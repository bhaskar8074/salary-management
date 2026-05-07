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

    it 'combines multiple filters with AND' do
      match = create(:employee,
                     country: 'US',
                     job_title: 'Developer',
                     department: 'Engineering',
                     first_name: 'Ada',
                     last_name: 'Lovelace')
      create(:employee,
             country: 'US',
             job_title: 'Developer',
             department: 'Sales',
             first_name: 'Ada',
             last_name: 'Other')
      create(:employee,
             country: 'CA',
             job_title: 'Developer',
             department: 'Engineering',
             first_name: 'Ada',
             last_name: 'Lovelace')

      result = described_class.new(
        scope: Employee.all,
        params: {
          country: 'US',
          job_title: 'Developer',
          department: 'Engineering',
          search: 'lovelace'
        }
      ).call

      expect(result).to contain_exactly(match)
    end

    it 'ignores nil and blank filter values' do
      create(:employee, country: 'US')
      result = described_class.new(
        scope: Employee.all,
        params: { country: '', department: '   ', search: nil, job_title: nil }
      ).call
      expect(result.count).to eq(1)
    end

    it 'uses indexed columns for filters in SQL' do
      sql = described_class.new(
        scope: Employee.all,
        params: { country: 'US', job_title: 'Dev', department: 'Eng', search: 'ada' }
      ).call.to_sql

      expect(sql).to match(/["`]?country["`]?/)
      expect(sql).to match(/["`]?job_title["`]?/)
      expect(sql).to match(/["`]?department["`]?/)
      expect(sql).to match(/full_name/i)
    end
  end
end
