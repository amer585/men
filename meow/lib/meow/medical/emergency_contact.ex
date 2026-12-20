defmodule Meow.Medical.EmergencyContact do
  use Ecto.Schema
  import Ecto.Changeset

  @primary_key {:id, :binary_id, autogenerate: true}
  @foreign_key_type :binary_id

  schema "emergency_contacts" do
    field :contact_name, :string
    field :relationship_to_student, :string
    field :phone_number_primary, :string
    field :phone_number_secondary, :string

    belongs_to :student, Meow.Medical.Student, foreign_key: :student_id

    timestamps(type: :utc_datetime)
  end

  @doc """
  Changeset validate for critical contact parameters.
  """
  def changeset(contact, attrs) do
    contact
    |> cast(attrs, [:contact_name, :relationship_to_student, :phone_number_primary, :phone_number_secondary, :student_id])
    |> validate_required([:contact_name, :relationship_to_student, :phone_number_primary, :student_id])
    |> validate_length(:phone_number_primary, min: 7, message: "must be a valid phone number format")
  end
end
