# frozen_string_literal: true

class EmployeeFilter
  FILTERS = {
    country: ->(relation, value) { relation.where(country: value) },
    job_title: ->(relation, value) { relation.where(job_title: value) },
    department: ->(relation, value) { relation.where(department: value) },
    search: lambda do |relation, value|
      pattern = "%#{ActiveRecord::Base.sanitize_sql_like(value.downcase)}%"
      relation.where('LOWER(full_name) LIKE ?', pattern)
    end
  }.freeze

  def initialize(scope: Employee.all, params: {})
    @scope = scope
    @params = params || {}
  end

  def call
    FILTERS.reduce(@scope) do |relation, (key, filter)|
      value = read_param(key)
      value ? filter.call(relation, value) : relation
    end
  end

  private

  def read_param(key)
    value = @params[key] || @params[key.to_s]
    return if value.nil?
    return if value.is_a?(String) && value.strip.empty?

    value.is_a?(String) ? value.strip : value
  end
end
