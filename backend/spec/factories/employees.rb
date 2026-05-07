# frozen_string_literal: true

FactoryBot.define do
  factory :employee do
    first_name { Faker::Name.first_name }
    last_name { Faker::Name.last_name }
    full_name { "#{first_name} #{last_name}" }
    sequence(:email) { |n| "employee#{n}@example.com" }
    job_title { 'Software Engineer' }
    department { 'Engineering' }
    country { 'US' }
    salary_cents { 120_000_00 }
    currency { 'USD' }
    hire_date { Date.new(2020, 1, 15) }
    employment_type { 'full_time' }
    manager { nil }
  end
end
