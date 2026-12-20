defmodule Meow.Medical.MedicalRecord do
  use Ecto.Schema
  import Ecto.Changeset

  @primary_key {:id, :binary_id, autogenerate: true}
  @foreign_key_type :binary_id

  @blood_types ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]

  schema "medical_records" do
    field :blood_type, :string
    field :allergies, :string
    field :chronic_conditions, :string
    field :current_medications, :string
    field :special_instructions, :string

    belongs_to :student, Meow.Medical.Student, foreign_key: :student_id

    timestamps(type: :utc_datetime)
  end

  @doc """
  Changeset validation for emergency medical information containing health enums.
  """
  def changeset(medical_record, attrs) do
    medical_record
    |> cast(attrs, [:blood_type, :allergies, :chronic_conditions, :current_medications, :special_instructions, :student_id])
    |> validate_required([:blood_type, :student_id])
    |> validate_inclusion(:blood_type, @blood_types, message: "must be a recognized clinical ABO blood type group")
    |> unique_constraint(:student_id)
  end
end
