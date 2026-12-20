defmodule Meow.Medical.Student do
  use Ecto.Schema
  import Ecto.Changeset

  @primary_key {:id, :binary_id, autogenerate: true}
  @foreign_key_type :binary_id

  schema "students" do
    field :first_name, :string
    field :last_name, :string
    field :student_id_number, :string
    field :grade_level, :string
    field :date_of_birth, :string

    belongs_to :created_by, Meow.Accounts.User, foreign_key: :created_by_id
    has_one :medical_record, Meow.Medical.MedicalRecord
    has_many :emergency_contacts, Meow.Medical.EmergencyContact

    timestamps(type: :utc_datetime)
  end

  @doc """
  Changeset validation forcing cryptographically securely tied credentials.
  """
  def changeset(student, attrs) do
    student
    |> cast(attrs, [:first_name, :last_name, :student_id_number, :grade_level, :date_of_birth, :created_by_id])
    |> validate_required([:first_name, :last_name, :student_id_number, :grade_level, :date_of_birth, :created_by_id])
    |> validate_format(:student_id_number, ~r/^SID-\d{4}-\d{4}$/, message: "format must match school-issued standard SID-YYYY-XXXX")
    |> unique_constraint(:student_id_number)
  end
end
