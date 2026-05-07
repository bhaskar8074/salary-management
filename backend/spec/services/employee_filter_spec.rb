# frozen_string_literal: true

require 'rails_helper'

RSpec.describe EmployeeFilter do
  describe '#call' do
    it 'returns all employees when no filters are given' do
      create_list(:employee, 2)
      scope = Employee.all
      result = described_class.new(scope:, params: {}).call
      expect(result.count).to eq(2)
    end
  end
end
