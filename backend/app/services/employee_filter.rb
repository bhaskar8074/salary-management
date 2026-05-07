# frozen_string_literal: true

class EmployeeFilter
  def initialize(scope: Employee.all, params: {})
    @scope = scope
    @params = params || {}
  end

  def call
    @scope
  end
end
