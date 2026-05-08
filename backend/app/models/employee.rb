# frozen_string_literal: true

class Employee < ApplicationRecord
  belongs_to :manager, class_name: 'Employee', inverse_of: :reports, optional: true
  has_many :reports, class_name: 'Employee', foreign_key: :manager_id, inverse_of: :manager, dependent: :nullify

  enum :employment_type,
       {
         full_time: 'full_time',
         part_time: 'part_time',
         contractor: 'contractor'
       },
       validate: true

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

  # Distinct job titles for filter UIs (optionally scoped by ISO country).
  def self.distinct_job_titles(country: nil)
    rel = all
    rel = rel.where(country:) if country.present?
    rel.distinct.order(:job_title).pluck(:job_title)
  end

  private

  def normalize_full_name
    self.full_name = "#{first_name.to_s.strip} #{last_name.to_s.strip}".strip
  end
end
