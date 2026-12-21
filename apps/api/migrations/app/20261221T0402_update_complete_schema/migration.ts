#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/de0326a8209b6a1a2663b6c532079b8e86f21dae6728979fa9cb63826a867b5e/contract';
import startContract from '../../snapshots/de0326a8209b6a1a2663b6c532079b8e86f21dae6728979fa9cb63826a867b5e/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/f5f19d1260016293207a7b100c6a7c271f968dde490bd5189466dfd6555b28f4/contract';
import endContract from '../../snapshots/f5f19d1260016293207a7b100c6a7c271f968dde490bd5189466dfd6555b28f4/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropTable({ schema: 'public', table: 'Post' }),
      this.dropTable({ schema: 'public', table: 'User' }),
      this.createTable({
        schema: 'public',
        table: 'access_codes',
        columns: [
          col('code_hash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('code_hint', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'audit_logs',
        columns: [
          col('action', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('diff', 'json', { codecRef: { codecId: 'pg/json@1' } }),
          col('entity', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('entity_id', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('staff_id', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'auth_events',
        columns: [
          col('actor_type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('ip_address', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('occurred_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('staff_id', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('student_id', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('user_agent', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'auth_events_actor_type_check_0e0f22c7',
            sql`"actor_type" IN ('STUDENT', 'STAFF')`,
          ),
          checkExpression(
            'auth_events_type_check_61838fc2',
            sql`"type" IN ('LOGIN', 'LOGOUT', 'LOGIN_FAILED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'books',
        columns: [
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'cities',
        columns: [
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'games',
        columns: [
          col('cover_url', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('display_order', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('is_published', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('slug', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'lessons',
        columns: [
          col('build_id', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('launch_mode', 'text', {
            notNull: true,
            default: lit('EXTERNAL'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('position', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('session_number', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('term_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('title', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('url', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'lessons_launch_mode_check_55420a82',
            sql`"launch_mode" IN ('EXTERNAL', 'IFRAME')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'schools',
        columns: [
          col('city_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'staff_schools',
        columns: [
          col('school_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('staff_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['staff_id', 'school_id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'staff_users',
        columns: [
          col('approved_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('approved_by_id', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('full_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('last_login_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('mfa_enabled', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('mfa_secret', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('password_hash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('permissions', 'text[]', {
            notNull: true,
            default: lit([]),
            codecRef: { codecId: 'pg/text@1', many: true },
          }),
          col('role', 'text', {
            notNull: true,
            default: lit('TEACHER'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('PENDING'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'staff_users_permissions_elem_not_null_318e2952',
            sql`array_position("permissions", NULL) IS NULL`,
          ),
          checkExpression(
            'staff_users_role_check_df436cb7',
            sql`"role" IN ('SUPER_ADMIN', 'ADMIN', 'SUPPORT', 'TEACHER')`,
          ),
          checkExpression(
            'staff_users_status_check_7c5ddd00',
            sql`"status" IN ('PENDING', 'ACTIVE', 'SUSPENDED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'students',
        columns: [
          col('access_code_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('book_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('city_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('consent_accepted_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('consent_version', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('deleted_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('document_number', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('full_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('grade', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('last_login_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('legacy_id', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('school_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'terms',
        columns: [
          col('game_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('position', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'webgl_builds',
        columns: [
          col('active_version', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('folder', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'access_codes',
        constraint: 'access_codes_code_hash_key',
        columns: ['code_hash'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'books',
        constraint: 'books_name_key',
        columns: ['name'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'cities',
        constraint: 'cities_name_key',
        columns: ['name'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'games',
        constraint: 'games_name_key',
        columns: ['name'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'games',
        constraint: 'games_slug_key',
        columns: ['slug'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'schools',
        constraint: 'schools_city_id_name_key',
        columns: ['city_id', 'name'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'staff_users',
        constraint: 'staff_users_email_key',
        columns: ['email'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'students',
        constraint: 'students_access_code_id_key',
        columns: ['access_code_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'students',
        constraint: 'students_document_number_key',
        columns: ['document_number'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'students',
        constraint: 'students_legacy_id_key',
        columns: ['legacy_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'terms',
        constraint: 'terms_game_id_position_key',
        columns: ['game_id', 'position'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'webgl_builds',
        constraint: 'webgl_builds_folder_key',
        columns: ['folder'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'audit_logs',
        index: 'audit_logs_created_at_idx_225d8c0f',
        columns: ['created_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'audit_logs',
        index: 'audit_logs_entity_entity_id_idx_6c9a2949',
        columns: ['entity', 'entity_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'audit_logs',
        index: 'audit_logs_staff_id_idx_416d53f4',
        columns: ['staff_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'auth_events',
        index: 'auth_events_occurred_at_idx_6e70913f',
        columns: ['occurred_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'auth_events',
        index: 'auth_events_staff_id_idx_416d53f4',
        columns: ['staff_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'auth_events',
        index: 'auth_events_student_id_idx_dcf4f5c9',
        columns: ['student_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'auth_events',
        index: 'auth_events_student_id_occurred_at_idx_df1e259a',
        columns: ['student_id', 'occurred_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'games',
        index: 'games_display_order_idx_91177586',
        columns: ['display_order'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'lessons',
        index: 'lessons_build_id_idx_9bd6250d',
        columns: ['build_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'lessons',
        index: 'lessons_term_id_idx_f8558769',
        columns: ['term_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'lessons',
        index: 'lessons_term_id_session_number_position_idx_23d60874',
        columns: ['term_id', 'session_number', 'position'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'schools',
        index: 'schools_city_id_idx_79640ef2',
        columns: ['city_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'staff_schools',
        index: 'staff_schools_school_id_idx_ddaaeb3b',
        columns: ['school_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'staff_schools',
        index: 'staff_schools_staff_id_idx_416d53f4',
        columns: ['staff_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'staff_users',
        index: 'staff_users_approved_by_id_idx_0d5fa022',
        columns: ['approved_by_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'students',
        index: 'students_book_id_idx_abfe80f1',
        columns: ['book_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'students',
        index: 'students_city_id_idx_79640ef2',
        columns: ['city_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'students',
        index: 'students_school_id_idx_ddaaeb3b',
        columns: ['school_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'terms',
        index: 'terms_game_id_idx_aa9dd7a6',
        columns: ['game_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'audit_logs',
        foreignKey: {
          name: 'audit_logs_staff_id_fkey',
          columns: ['staff_id'],
          references: { schema: 'public', table: 'staff_users', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'auth_events',
        foreignKey: {
          name: 'auth_events_staff_id_fkey',
          columns: ['staff_id'],
          references: { schema: 'public', table: 'staff_users', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'auth_events',
        foreignKey: {
          name: 'auth_events_student_id_fkey',
          columns: ['student_id'],
          references: { schema: 'public', table: 'students', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'lessons',
        foreignKey: {
          name: 'lessons_build_id_fkey',
          columns: ['build_id'],
          references: { schema: 'public', table: 'webgl_builds', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'lessons',
        foreignKey: {
          name: 'lessons_term_id_fkey',
          columns: ['term_id'],
          references: { schema: 'public', table: 'terms', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'schools',
        foreignKey: {
          name: 'schools_city_id_fkey',
          columns: ['city_id'],
          references: { schema: 'public', table: 'cities', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'staff_schools',
        foreignKey: {
          name: 'staff_schools_school_id_fkey',
          columns: ['school_id'],
          references: { schema: 'public', table: 'schools', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'staff_schools',
        foreignKey: {
          name: 'staff_schools_staff_id_fkey',
          columns: ['staff_id'],
          references: { schema: 'public', table: 'staff_users', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'staff_users',
        foreignKey: {
          name: 'staff_users_approved_by_id_fkey',
          columns: ['approved_by_id'],
          references: { schema: 'public', table: 'staff_users', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'students',
        foreignKey: {
          name: 'students_book_id_fkey',
          columns: ['book_id'],
          references: { schema: 'public', table: 'books', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'students',
        foreignKey: {
          name: 'students_city_id_fkey',
          columns: ['city_id'],
          references: { schema: 'public', table: 'cities', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'students',
        foreignKey: {
          name: 'students_school_id_fkey',
          columns: ['school_id'],
          references: { schema: 'public', table: 'schools', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'students',
        foreignKey: {
          name: 'students_access_code_id_fkey',
          columns: ['access_code_id'],
          references: { schema: 'public', table: 'access_codes', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'terms',
        foreignKey: {
          name: 'terms_game_id_fkey',
          columns: ['game_id'],
          references: { schema: 'public', table: 'games', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
