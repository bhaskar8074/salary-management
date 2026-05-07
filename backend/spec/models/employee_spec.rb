# frozen_string_literal: true

require 'rails_helper'

RSpec.describe Employee, type: :model do
  describe 'validations' do
    it 'requires first_name' do
      employee = build(:employee, first_name: '')
      expect(employee).not_to be_valid
      expect(employee.errors[:first_name]).to include("can't be blank")
    end

    it 'requires last_name' do
      employee = build(:employee, last_name: '')
      expect(employee).not_to be_valid
      expect(employee.errors[:last_name]).to include("can't be blank")
    end

    it 'requires email' do
      employee = build(:employee, email: '')
      expect(employee).not_to be_valid
      expect(employee.errors[:email]).to include("can't be blank")
    end

    it 'requires email in valid format' do
      employee = build(:employee, email: 'not-an-email')
      expect(employee).not_to be_valid
      expect(employee.errors[:email]).not_to be_empty
    end

    it 'requires unique email' do
      create(:employee, email: 'duplicate@example.com')
      employee = build(:employee, email: 'duplicate@example.com')
      expect(employee).not_to be_valid
      expect(employee.errors[:email]).to include('has already been taken')
    end

    it 'requires job_title' do
      employee = build(:employee, job_title: '')
      expect(employee).not_to be_valid
      expect(employee.errors[:job_title]).to include("can't be blank")
    end

    it 'requires department' do
      employee = build(:employee, department: '')
      expect(employee).not_to be_valid
      expect(employee.errors[:department]).to include("can't be blank")
    end

    it 'requires country' do
      employee = build(:employee, country: '')
      expect(employee).not_to be_valid
      expect(employee.errors[:country]).to include("can't be blank")
    end

    it 'requires salary_cents to be a positive integer' do
      expect(build(:employee, salary_cents: 0)).not_to be_valid
      expect(build(:employee, salary_cents: -1)).not_to be_valid
      expect(build(:employee, salary_cents: 1.5)).not_to be_valid
    end

    it 'requires country to be a valid ISO alpha-2 code' do
      employee = build(:employee, country: 'ZZ')
      expect(employee).not_to be_valid
      expect(employee.errors[:country]).not_to be_empty
    end

    it 'derives full_name from first_name and last_name' do
      employee = build(:employee, first_name: 'Jane', last_name: 'Doe', full_name: '')
      expect(employee).to be_valid
      expect(employee.full_name).to eq('Jane Doe')
    end
  end

  describe 'associations' do
    it { is_expected.to belong_to(:manager).class_name('Employee').optional }
    it { is_expected.to have_many(:reports).class_name('Employee').with_foreign_key(:manager_id).inverse_of(:manager) }
  end

  describe 'employment_type' do
    it 'only allows full_time, part_time, or contractor' do
      employee = build(:employee, employment_type: 'intern')
      expect(employee).not_to be_valid
      expect(employee.errors[:employment_type]).not_to be_empty
    end
  end
end
