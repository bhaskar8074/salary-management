# frozen_string_literal: true

class EmployeeSerializer
  def initialize(employee)
    @employee = employee
  end

  def to_h
    {
      id: @employee.id,
      first_name: @employee.first_name,
      last_name: @employee.last_name,
      full_name: @employee.full_name,
      email: @employee.email,
      job_title: @employee.job_title,
      department: @employee.department,
      country: @employee.country,
      salary_cents: @employee.salary_cents,
      currency: @employee.currency,
      hire_date: @employee.hire_date&.iso8601,
      employment_type: @employee.employment_type,
      manager_id: @employee.manager_id,
      created_at: @employee.created_at&.iso8601(3),
      updated_at: @employee.updated_at&.iso8601(3)
    }
  end
end
