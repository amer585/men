# priv/repo/seeds.exs
# Script for seeding the Cairo Ministry of Education school portal database.
# Can be run on your Elixir Phoenix release node as: mix run priv/repo/seeds.exs

alias Meow.Repo
alias Meow.Accounts.User
alias Meow.Medical.Student
alias Meow.Medical.MedicalRecord
alias Meow.Medical.EmergencyContact

unless System.get_env("ALLOW_DESTRUCTIVE_SEEDS") == "true" do
  raise """
  Refusing to run destructive seeds.

  This project can be connected to a live Turso database. Set
  ALLOW_DESTRUCTIVE_SEEDS=true only for a disposable database.
  """
end

IO.puts "Initializing Cairo Ministry Seed Sequence..."

# 1. Clean previous data safely
IO.puts "Tearing down existing tables..."
Repo.delete_all(EmergencyContact)
Repo.delete_all(MedicalRecord)
Repo.delete_all(Student)
Repo.delete_all(User)

# 2. Seed Master Admin
IO.puts "Provisioning Master Portal Admin Account..."
admin = %User{
  id: "admin_cairo_master_01",
  email: "468594543@cairo2.moe.edu.eg",
  password_hash: "CairoSchoolPass!", # Pre-configured secure admin passcode
  name: "Moustafa Kamal",
  role: "admin",
  invitation_token: nil,
  token_expires_at: nil
}
Repo.insert!(admin)

# 3. Seed Invited Staff (Initially null password, active invitation onboarding token)
IO.puts "Provisioning Invited School Nurse (Onboarding Token Active)..."
nurse = %User{
  id: "nurse_sherif_01",
  email: "nurse.sherif@cairo2.moe.edu.eg",
  password_hash: nil,
  name: "Sherif Hegazi",
  role: "nurse",
  invitation_token: "cairo_portal_invite_nurse",
  token_expires_at: ~N[2026-06-30 00:00:00]
}
Repo.insert!(nurse)

IO.puts "Provisioning Invited Classroom Teacher (Onboarding Token Active)..."
teacher = %User{
  id: "teacher_farid_01",
  email: "teacher.farid@cairo2.moe.edu.eg",
  password_hash: nil,
  name: "Farid Mansour",
  role: "teacher",
  invitation_token: "cairo_portal_invite_teacher",
  token_expires_at: ~N[2026-06-30 00:00:00]
}
Repo.insert!(teacher)

# 4. Seed Cairo Student Records
IO.puts "Provisioning Educational Student Enrollment passports..."
s1 = %Student{
  id: "student_cairo_01",
  first_name: "Youssef",
  last_name: "Mansour",
  student_id_number: "SID-2026-9041",
  grade_level: "Grade 4",
  date_of_birth: "2016-04-12",
  created_by_id: "admin_cairo_master_01"
}
Repo.insert!(s1)

s2 = %Student{
  id: "student_cairo_02",
  first_name: "Mariam",
  last_name: "Hassan",
  student_id_number: "SID-2026-3824",
  grade_level: "Grade 7",
  date_of_birth: "2013-09-28",
  created_by_id: "admin_cairo_master_01"
}
Repo.insert!(s2)

s3 = %Student{
  id: "student_cairo_03",
  first_name: "Tarek",
  last_name: "Ahmed",
  student_id_number: "SID-2026-1192",
  grade_level: "Grade 2",
  date_of_birth: "2018-11-05",
  created_by_id: "admin_cairo_master_01"
}
Repo.insert!(s3)

# 5. Seed Medical Profiles
IO.puts "Mapping clinical health records..."
mr1 = %MedicalRecord{
  id: "med_rec_01",
  blood_type: "O-",
  allergies: "Severe Peanut Allergy (Anaphylaxis risk). Avoid cross-contamination.",
  chronic_conditions: "Asthma (Exercise-induced)",
  current_medications: "Albuterol Inhaler (as needed)",
  special_instructions: "Administer EpiPen immediately if peanut exposure is suspected.",
  student_id: "student_cairo_01"
}
Repo.insert!(mr1)

mr2 = %MedicalRecord{
  id: "med_rec_02",
  blood_type: "A+",
  allergies: "Penicillin, Dairy (Mild sensitivity)",
  chronic_conditions: "Type 1 Diabetes",
  current_medications: "Insulin (with meals)",
  special_instructions: "Monitor blood sugar daily with nurse supervision.",
  student_id: "student_cairo_02"
}
Repo.insert!(mr2)

mr3 = %MedicalRecord{
  id: "med_rec_03",
  blood_type: "AB+",
  allergies: "Bee Stings",
  chronic_conditions: "None",
  current_medications: "Claritin (seasonal)",
  special_instructions: "Keep cold compress handy and notify parents if stung.",
  student_id: "student_cairo_03"
}
Repo.insert!(mr3)

# 6. Seed Emergency Contacts
IO.puts "Establishing immediate family emergency contacts..."
ec1 = %EmergencyContact{
  id: "em_contact_01",
  contact_name: "Elena Mansour",
  relationship_to_student: "Mother",
  phone_number_primary: "+20 10 302 9901",
  phone_number_secondary: "+20 12 302 9902",
  student_id: "student_cairo_01"
}
Repo.insert!(ec1)

ec2 = %EmergencyContact{
  id: "em_contact_02",
  contact_name: "Carlos Hassan",
  relationship_to_student: "Father",
  phone_number_primary: "+20 11 441 2300",
  phone_number_secondary: nil,
  student_id: "student_cairo_02"
}
Repo.insert!(ec2)

ec3 = %EmergencyContact{
  id: "em_contact_03",
  contact_name: "Mei Ahmed",
  relationship_to_student: "Mother",
  phone_number_primary: "+20 15 774 8890",
  phone_number_secondary: nil,
  student_id: "student_cairo_03"
}
Repo.insert!(ec3)

IO.puts "Cairo Ministry School Portal Seeding Executed Successfully!"
