defmodule Meow.Accounts.User do
  use Ecto.Schema
  import Ecto.Changeset

  @primary_key {:id, :binary_id, autogenerate: true}
  @foreign_key_type :binary_id
  
  schema "users" do
    field :email, :string
    field :password_hash, :string
    field :name, :string
    field :role, :string, default: "teacher"
    field :invitation_token, :string
    field :token_expires_at, :naive_datetime

    has_many :created_students, Meow.Medical.Student, foreign_key: :created_by_id

    timestamps(type: :utc_datetime)
  end

  @doc """
  Basic changeset for school staff registration.
  """
  def changeset(user, attrs) do
    user
    |> cast(attrs, [:email, :name, :role, :password_hash, :invitation_token, :token_expires_at])
    |> validate_required([:email, :name])
    |> validate_format(:email, ~r/^[^\s]+@[^\s]+$/, message: "must be a valid email address")
    |> validate_inclusion(:role, ["admin", "nurse", "teacher"], message: "must be an authorized school role")
    |> unique_constraint(:email)
  end
end
