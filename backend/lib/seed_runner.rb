# frozen_string_literal: true

class SeedRunner
  BATCH_SIZE = 1000
  DEFAULT_COUNT = 10_000

  JOB_TITLES = ['Software Engineer', 'Designer', 'Product Manager',
                'Data Analyst', 'HR Partner'].freeze
  DEPARTMENTS = ['Engineering', 'Product', 'Design', 'Sales', 'Operations',
                 'Human Resources', 'Finance'].freeze
  COUNTRIES = %w[US CA GB DE FR AU JP NL SE].freeze
  EMPLOYMENT_TYPES = %w[full_time part_time contractor].freeze

  def self.run!(count: default_count_from_env)
    new(count:).run!
  end

  def self.default_count_from_env
    ENV.fetch('SEED_COUNT', DEFAULT_COUNT).to_i
  end

  def initialize(count: DEFAULT_COUNT)
    @count = count.positive? ? count : DEFAULT_COUNT
  end

  def run!
    Employee.delete_all
    generator = NameGenerator.new(
      first_names_path: Rails.root.join('db/seed_data/first_names.txt'),
      last_names_path: Rails.root.join('db/seed_data/last_names.txt')
    )

    now = Time.current.utc
    rows = Array.new(@count) { |i| build_row(i, generator:, now:) }

    rows.each_slice(BATCH_SIZE) { |batch| Employee.insert_all!(batch) }
    ManagerAssigner.assign!(Employee.order(:id).ids)
    self
  end

  private

  def build_row(index, generator:, now:)
    first_name, last_name = generator.pair(index)
    hire_date = Date.iso8601('2018-01-01') + (index % 2800).days

    salary_base = 5_000_000 # cents — example ~$50k scaled; stays positive with remainder
    {
      first_name: first_name,
      last_name: last_name,
      full_name: "#{first_name} #{last_name}".strip,
      email: format('employee-seed-%06d@example.invalid', index),
      job_title: JOB_TITLES[index % JOB_TITLES.size],
      department: DEPARTMENTS[index % DEPARTMENTS.size],
      country: COUNTRIES[index % COUNTRIES.size],
      salary_cents: salary_base + ((index % 750) * 1_500),
      currency: 'USD',
      hire_date: hire_date,
      employment_type: EMPLOYMENT_TYPES[index % EMPLOYMENT_TYPES.size],
      manager_id: nil,
      created_at: now,
      updated_at: now
    }
  end
end
