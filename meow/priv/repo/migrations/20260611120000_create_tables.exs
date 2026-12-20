defmodule Meow.Repo.Migrations.CreateTables do
  use Ecto.Migration

  def change do
    # 1. School Administrators and staff users table
    create table(:users, primary_key: false) do
      add :id, :binary_id, primary_key: true
      add :email, :string, null: false
      add :password_hash, :string, null: true
      add :name, :string, null: false
      add :role, :string, null: false, default: "teacher"
      add :invitation_token, :string, null: true
      add :token_expires_at, :naive_datetime, null: true

      timestamps(type: :utc_datetime)
    end

    create unique_index(:users, [:email])

    # 2. Students table with cryptographically unguessable UUID primary_key
    create table(:students, primary_key: false) do
      add :id, :binary_id, primary_key: true
      add :first_name, :string, null: false
      add :last_name, :string, null: false
      add :student_id_number, :string, null: false
      add :grade_level, :string, null: false
      add :date_of_birth, :string, null: false
      # School faculty creator
      add :created_by_id, references(:users, type: :binary_id, on_delete: :nilify_all), null: false

      timestamps(type: :utc_datetime)
    end

    create unique_index(:students, [:student_id_number])
    create index(:students, [:created_by_id])

    # 3. Emergency Medical Records summary (One-to-One with Student)
    create table(:medical_records, primary_key: false) do
      add :id, :binary_id, primary_key: true
      add :blood_type, :string, null: false
      add :allergies, :text
      add :chronic_conditions, :text
      add :current_medications, :text
      add :special_instructions, :text
      add :student_id, references(:students, type: :binary_id, on_delete: :delete_all), null: false

      timestamps(type: :utc_datetime)
    end

    # Enforce one-to-one constraint via unique index
    create unique_index(:medical_records, [:student_id])

    # 4. Emergency Contacts table (Many-to-One with Student)
    create table(:emergency_contacts, primary_key: false) do
      add :id, :binary_id, primary_key: true
      add :contact_name, :string, null: false
      add :relationship_to_student, :string, null: false
      add :phone_number_primary, :string, null: false
      add :phone_number_secondary, :string
      add :student_id, references(:students, type: :binary_id, on_delete: :delete_all), null: false

      timestamps(type: :utc_datetime)
    end

    create index(:emergency_contacts, [:student_id])
  end
end
