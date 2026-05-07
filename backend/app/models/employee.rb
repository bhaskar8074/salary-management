# frozen_string_literal: true

class Employee < ApplicationRecord
  validate :country_must_be_iso_alpha2

  validates :first_name, presence: true
  validates :last_name, presence: true
  validates :email, presence: true,
                    format: { with: URI::MailTo::EMAIL_REGEXP },
                    uniqueness: { case_sensitive: false }
  validates :job_title, presence: true
  validates :department, presence: true
  validates :country, presence: true
  validates :salary_cents, numericality: { only_integer: true, greater_than: 0 }

  private

  def country_must_be_iso_alpha2
    return if country.blank?

    code = country.to_s.strip.upcase
    self.country = code

    return if code.match?(/\A[A-Z]{2}\z/) && ISO3166::Country.codes.include?(code)

    errors.add(:country, 'must be a valid ISO alpha-2 country code')
  end
end
