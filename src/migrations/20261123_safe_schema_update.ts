
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    -- Add missing SEO schema types
    ALTER TYPE "enum_pages_seo_schema_type" ADD VALUE IF NOT EXISTS 'AboutPage';
    ALTER TYPE "enum_pages_seo_schema_type" ADD VALUE IF NOT EXISTS 'WebSite';
    ALTER TYPE "enum_pages_seo_schema_type" ADD VALUE IF NOT EXISTS 'BreadcrumbList';
    ALTER TYPE "enum_pages_seo_schema_type" ADD VALUE IF NOT EXISTS 'Physician';

    ALTER TYPE "enum__pages_v_version_seo_schema_type" ADD VALUE IF NOT EXISTS 'AboutPage';
    ALTER TYPE "enum__pages_v_version_seo_schema_type" ADD VALUE IF NOT EXISTS 'WebSite';
    ALTER TYPE "enum__pages_v_version_seo_schema_type" ADD VALUE IF NOT EXISTS 'BreadcrumbList';
    ALTER TYPE "enum__pages_v_version_seo_schema_type" ADD VALUE IF NOT EXISTS 'Physician';

    -- Create image preview enum types if they do not exist
    DO $$ BEGIN
      CREATE TYPE "enum_pages_seo_max_image_preview" AS ENUM ('none', 'standard', 'large');
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;

    DO $$ BEGIN
      CREATE TYPE "enum__pages_v_version_seo_max_image_preview" AS ENUM ('none', 'standard', 'large');
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;

    -- Add missing SEO columns to pages
    ALTER TABLE "pages"
      ADD COLUMN IF NOT EXISTS "seo_no_image_index" boolean DEFAULT false,
      ADD COLUMN IF NOT EXISTS "seo_max_snippet" numeric DEFAULT -1,
      ADD COLUMN IF NOT EXISTS "seo_max_video_preview" numeric DEFAULT -1,
      ADD COLUMN IF NOT EXISTS "seo_max_image_preview" "enum_pages_seo_max_image_preview" DEFAULT 'large',
      ADD COLUMN IF NOT EXISTS "seo_cornerstone_content" boolean DEFAULT false,
      ADD COLUMN IF NOT EXISTS "seo_open_graph_video_u_r_l" varchar,
      ADD COLUMN IF NOT EXISTS "seo_open_graph_article_section" varchar;

    -- Add matching SEO columns to page versions
    ALTER TABLE "_pages_v"
      ADD COLUMN IF NOT EXISTS "version_seo_no_image_index" boolean DEFAULT false,
      ADD COLUMN IF NOT EXISTS "version_seo_max_snippet" numeric DEFAULT -1,
      ADD COLUMN IF NOT EXISTS "version_seo_max_video_preview" numeric DEFAULT -1,
      ADD COLUMN IF NOT EXISTS "version_seo_max_image_preview" "enum__pages_v_version_seo_max_image_preview" DEFAULT 'large',
      ADD COLUMN IF NOT EXISTS "version_seo_cornerstone_content" boolean DEFAULT false,
      ADD COLUMN IF NOT EXISTS "version_seo_open_graph_video_u_r_l" varchar,
      ADD COLUMN IF NOT EXISTS "version_seo_open_graph_article_section" varchar;

    -- Open Graph article tags table
    CREATE TABLE IF NOT EXISTS "pages_seo_open_graph_article_tags" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "tag" varchar
    );

    -- Open Graph article tags table for page versions
    CREATE TABLE IF NOT EXISTS "_pages_v_version_seo_open_graph_article_tags" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" serial PRIMARY KEY NOT NULL,
      "tag" varchar,
      "_uuid" varchar
    );

    CREATE INDEX IF NOT EXISTS "pages_seo_open_graph_article_tags_order_idx"
      ON "pages_seo_open_graph_article_tags" ("_order");

    CREATE INDEX IF NOT EXISTS "pages_seo_open_graph_article_tags_parent_id_idx"
      ON "pages_seo_open_graph_article_tags" ("_parent_id");

    CREATE INDEX IF NOT EXISTS "_pages_v_version_seo_open_graph_article_tags_order_idx"
      ON "_pages_v_version_seo_open_graph_article_tags" ("_order");

    CREATE INDEX IF NOT EXISTS "_pages_v_version_seo_open_graph_article_tags_parent_id_idx"
      ON "_pages_v_version_seo_open_graph_article_tags" ("_parent_id");

    -- Redirect collection enum types
    DO $$ BEGIN
      CREATE TYPE "enum_redirects_redirect_type" AS ENUM ('301', '302', '307', '308', '410');
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;

    DO $$ BEGIN
      CREATE TYPE "enum_redirects_match_type" AS ENUM ('exact', 'regex');
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;

    -- Redirects collection table
    CREATE TABLE IF NOT EXISTS "redirects" (
      "id" serial PRIMARY KEY NOT NULL,
      "source_u_r_l" varchar NOT NULL,
      "target_u_r_l" varchar,
      "redirect_type" "enum_redirects_redirect_type" DEFAULT '301' NOT NULL,
      "match_type" "enum_redirects_match_type" DEFAULT 'exact' NOT NULL,
      "preserve_query" boolean DEFAULT true,
      "priority" numeric DEFAULT 0,
      "enabled" boolean DEFAULT true,
      "notes" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );

    CREATE INDEX IF NOT EXISTS "redirects_updated_at_idx"
      ON "redirects" ("updated_at");

    CREATE INDEX IF NOT EXISTS "redirects_created_at_idx"
      ON "redirects" ("created_at");

    -- SEO revisions collection table
    CREATE TABLE IF NOT EXISTS "seo_revisions" (
      "id" serial PRIMARY KEY NOT NULL,
      "revision_label" varchar NOT NULL,
      "page_id" integer NOT NULL,
      "seo_snapshot" jsonb NOT NULL,
      "changed_by_id" integer,
      "change_summary" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );

    CREATE INDEX IF NOT EXISTS "seo_revisions_page_idx"
      ON "seo_revisions" ("page_id");

    CREATE INDEX IF NOT EXISTS "seo_revisions_changed_by_idx"
      ON "seo_revisions" ("changed_by_id");

    CREATE INDEX IF NOT EXISTS "seo_revisions_updated_at_idx"
      ON "seo_revisions" ("updated_at");

    CREATE INDEX IF NOT EXISTS "seo_revisions_created_at_idx"
      ON "seo_revisions" ("created_at");

    -- Relationships for Open Graph article tags
    DO $$ BEGIN
      ALTER TABLE "pages_seo_open_graph_article_tags"
        ADD CONSTRAINT "pages_seo_open_graph_article_tags_parent_fk"
        FOREIGN KEY ("_parent_id") REFERENCES "pages"("id") ON DELETE cascade;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;

    DO $$ BEGIN
      ALTER TABLE "_pages_v_version_seo_open_graph_article_tags"
        ADD CONSTRAINT "_pages_v_version_seo_open_graph_article_tags_parent_fk"
        FOREIGN KEY ("_parent_id") REFERENCES "_pages_v"("id") ON DELETE cascade;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;

    -- SEO revision relationships
    DO $$ BEGIN
      ALTER TABLE "seo_revisions"
        ADD CONSTRAINT "seo_revisions_page_id_pages_id_fk"
        FOREIGN KEY ("page_id") REFERENCES "pages"("id") ON DELETE cascade;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;

    DO $$ BEGIN
      ALTER TABLE "seo_revisions"
        ADD CONSTRAINT "seo_revisions_changed_by_id_users_id_fk"
        FOREIGN KEY ("changed_by_id") REFERENCES "users"("id") ON DELETE set null;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;

    -- Add new collection references to Payload document locking
    ALTER TABLE "payload_locked_documents_rels"
      ADD COLUMN IF NOT EXISTS "redirects_id" integer,
      ADD COLUMN IF NOT EXISTS "seo_revisions_id" integer;

    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_redirects_id_idx"
      ON "payload_locked_documents_rels" ("redirects_id");

    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_seo_revisions_id_idx"
      ON "payload_locked_documents_rels" ("seo_revisions_id");

    DO $$ BEGIN
      ALTER TABLE "payload_locked_documents_rels"
        ADD CONSTRAINT "payload_locked_documents_rels_redirects_fk"
        FOREIGN KEY ("redirects_id") REFERENCES "redirects"("id") ON DELETE cascade;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;

    DO $$ BEGIN
      ALTER TABLE "payload_locked_documents_rels"
        ADD CONSTRAINT "payload_locked_documents_rels_seo_revisions_fk"
        FOREIGN KEY ("seo_revisions_id") REFERENCES "seo_revisions"("id") ON DELETE cascade;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Intentionally non-destructive.
  // Do not automatically remove schema or data from the production database.
  await db.execute(sql`SELECT 1`)
}
