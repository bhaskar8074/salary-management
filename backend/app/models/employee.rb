# frozen_string_literal: true

class Employee < ApplicationRecord
  before_validation :normalize_full_name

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

  private

  def normalize_full_name
    self.full_name = "#{first_name.to_s.strip} #{last_name.to_s.strip}".strip
  end
end
