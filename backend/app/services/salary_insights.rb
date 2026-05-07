# frozen_string_literal: true

class SalaryInsights
  class << self
    def by_country
      Employee
        .group(:country)
        .select(
          "#{Employee.table_name}.country",
          "MIN(#{Employee.table_name}.salary_cents) AS min_cents",
          "MAX(#{Employee.table_name}.salary_cents) AS max_cents",
          "AVG(#{Employee.table_name}.salary_cents) AS avg_cents",
          'COUNT(*) AS employee_count'
        )
        .map { |row| aggregate_row(row) }
    end

    def by_job_title_in_country(country:, job_title:)
      scope = Employee.where(country:, job_title:)
      count = scope.count
      return nil if count.zero?

      {
        country: country,
        job_title: job_title,
        avg: scope.average(:salary_cents).to_f.round,
        count: count
      }
    end

    def percentiles_by_country
      Employee.distinct.pluck(:country).sort.filter_map do |country|
        salaries = Employee.where(country:).order(:salary_cents).pluck(:salary_cents)
        next if salaries.empty?

        {
          country: country,
          p25: PercentileCalculator.percentile(salaries, 25),
          p50: PercentileCalculator.percentile(salaries, 50),
          p75: PercentileCalculator.percentile(salaries, 75),
          p90: PercentileCalculator.percentile(salaries, 90)
        }
      end
    end

    def headcount_by_department
      Employee
        .group(:department)
        .select(
          "#{Employee.table_name}.department",
          'COUNT(*) AS employee_count',
          "AVG(#{Employee.table_name}.salary_cents) AS avg_cents"
        )
        .map do |row|
          attrs = row.attributes
          {
            department: attrs['department'],
            count: attrs['employee_count'].to_i,
            avg_salary: attrs['avg_cents'].to_f.round
          }
        end
    end

    private

    def aggregate_row(row)
      attrs = row.attributes
      {
        country: attrs['country'],
        min: attrs['min_cents'].to_i,
        max: attrs['max_cents'].to_i,
        avg: attrs['avg_cents'].to_f.round,
        count: attrs['employee_count'].to_i
      }
    end
  end
end
