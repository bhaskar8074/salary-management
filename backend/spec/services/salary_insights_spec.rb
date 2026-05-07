# frozen_string_literal: true

require 'rails_helper'

RSpec.describe SalaryInsights do
  describe '.by_country' do
    it 'aggregates United States employees in one grouped row' do
      create(:employee, country: 'US', salary_cents: 50_000)
      create(:employee, country: 'US', salary_cents: 70_000)
      create(:employee, country: 'CA', salary_cents: 80_000)

      rows = described_class.by_country.index_by { |r| r[:country] }

      expect(rows['US']).to include(min: 50_000, max: 70_000, avg: 60_000, count: 2)
    end

    it 'aggregates Canada employees in one grouped row' do
      create(:employee, country: 'US', salary_cents: 50_000)
      create(:employee, country: 'CA', salary_cents: 80_000)

      rows = described_class.by_country.index_by { |r| r[:country] }

      expect(rows['CA']).to include(min: 80_000, max: 80_000, avg: 80_000, count: 1)
    end

    it 'returns an empty array when there are no employees' do
      expect(described_class.by_country).to eq([])
    end
  end

  describe '.by_job_title_in_country' do
    it 'returns average salary and count for the cohort' do
      create(:employee, country: 'US', job_title: 'Developer', salary_cents: 100_000)
      create(:employee, country: 'US', job_title: 'Developer', salary_cents: 120_000)

      result = described_class.by_job_title_in_country(country: 'US', job_title: 'Developer')

      expect(result).to eq(
        country: 'US',
        job_title: 'Developer',
        avg: 110_000,
        count: 2
      )
    end

    it 'returns nil when no employees match' do
      create(:employee, country: 'US', job_title: 'Designer')

      result = described_class.by_job_title_in_country(country: 'US', job_title: 'Ghost')

      expect(result).to be_nil
    end
  end

  describe '.percentiles_by_country' do
    it 'returns p25, p50, p75, p90 per country using salary_cents only' do
      create(:employee, country: 'US', salary_cents: 10_000)
      create(:employee, country: 'US', salary_cents: 20_000)
      create(:employee, country: 'US', salary_cents: 30_000)
      create(:employee, country: 'US', salary_cents: 40_000)

      row = described_class.percentiles_by_country.find { |r| r[:country] == 'US' }

      expect(row[:p25]).to eq(17_500)
      expect(row[:p50]).to eq(25_000)
      expect(row[:p75]).to eq(32_500)
      expect(row[:p90]).to eq(37_000)
    end
  end

  describe '.headcount_by_department' do
    it 'returns headcount and average salary per department' do
      create(:employee, department: 'Eng', salary_cents: 100_000)
      create(:employee, department: 'Eng', salary_cents: 120_000)
      create(:employee, department: 'HR', salary_cents: 80_000)

      rows = described_class.headcount_by_department.index_by { |r| r[:department] }

      expect(rows['Eng'][:count]).to eq(2)
      expect(rows['Eng'][:avg_salary]).to eq(110_000)
      expect(rows['HR'][:count]).to eq(1)
      expect(rows['HR'][:avg_salary]).to eq(80_000)
    end
  end
end
