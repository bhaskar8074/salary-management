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

    it 'filters by country' do
      match = create(:employee, country: 'US')
      create(:employee, country: 'CA')
      result = described_class.new(scope: Employee.all, params: { country: 'US' }).call
      expect(result).to contain_exactly(match)
    end

    it 'filters by job_title' do
      match = create(:employee, job_title: 'Designer')
      create(:employee, job_title: 'Engineer')
      result = described_class.new(scope: Employee.all, params: { job_title: 'Designer' }).call
      expect(result).to contain_exactly(match)
    end

    it 'filters by department' do
      match = create(:employee, department: 'Marketing')
      create(:employee, department: 'Engineering')
      result = described_class.new(scope: Employee.all, params: { department: 'Marketing' }).call
      expect(result).to contain_exactly(match)
    end

    it 'searches case-insensitively on full_name' do
      match = create(:employee, first_name: 'Ada', last_name: 'Lovelace')
      create(:employee, first_name: 'Bob', last_name: 'Smith')
      result = described_class.new(scope: Employee.all, params: { search: 'ada' }).call
      expect(result).to contain_exactly(match)
    end
  end
end
