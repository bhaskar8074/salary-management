# frozen_string_literal: true

class Employee < ApplicationRecord
  validates :first_name, presence: true
  validates :last_name, presence: true
  validates :email, presence: true,
                    format: { with: URI::MailTo::EMAIL_REGEXP },
                    uniqueness: { case_sensitive: false }
  validates :job_title, presence: true
  validates :department, presence: true
  validates :country, presence: true
  validates :country, iso_country: true
  validates :salary_cents, numericality: { only_integer: true, greater_than: 0 }
end
