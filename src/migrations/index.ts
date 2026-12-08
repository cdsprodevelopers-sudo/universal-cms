
import * as migration_20261123_safe_schema_update from './20261123_safe_schema_update'
import * as migration_20261126_063500_add_schema_generator_only from './20261126_063500_add_schema_generator_only'

export const migrations = [
  {
    up: migration_20261123_safe_schema_update.up,
    down: migration_20261123_safe_schema_update.down,
    name: '20261123_safe_schema_update',
  },
  {
    up: migration_20261126_063500_add_schema_generator_only.up,
    down: migration_20261126_063500_add_schema_generator_only.down,
    name: '20261126_063500_add_schema_generator_only',
  },
]
