# frozen_string_literal: true

class EmployeeFilter
  def initialize(scope: Employee.all, params: {})
    @scope = scope
    @params = params || {}
  end

  def call
    relation = @scope
    country = read_param(:country)
    relation = relation.where(country:) if country
    job_title = read_param(:job_title)
    relation = relation.where(job_title:) if job_title
    department = read_param(:department)
    relation = relation.where(department:) if department
    relation
  end

  private

  def read_param(key)
    value = @params[key] || @params[key.to_s]
    return if value.nil?
    return if value.is_a?(String) && value.strip.empty?

    value.is_a?(String) ? value.strip : value
  end
end
