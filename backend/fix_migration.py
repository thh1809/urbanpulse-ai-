import sys

with open('alembic/versions/a96525fbf65f_initial_migration.py', 'r', encoding='utf-8') as f:
    lines = f.readlines()

new_lines = []
for line in lines:
    if 'import sqlalchemy as sa' in line:
        new_lines.append(line)
        new_lines.append('import geoalchemy2\n')
    elif 'op.drop_table' in line or 'op.drop_index' in line:
        continue
    elif 'def upgrade() -> None:' in line:
        new_lines.append(line)
        new_lines.append('    op.execute("CREATE EXTENSION IF NOT EXISTS postgis")\n')
    else:
        new_lines.append(line)

with open('alembic/versions/a96525fbf65f_initial_migration.py', 'w', encoding='utf-8') as f:
    f.writelines(new_lines)
