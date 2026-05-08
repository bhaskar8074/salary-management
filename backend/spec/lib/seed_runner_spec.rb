# frozen_string_literal: true

require 'rails_helper'

RSpec.describe SeedRunner do
  let(:first_names) { Rails.root.join('db/seed_data/first_names.txt').readlines.map(&:strip).compact_blank }
  let(:last_names) { Rails.root.join('db/seed_data/last_names.txt').readlines.map(&:strip).compact_blank }

  def run_seed!(count)
    described_class.new(count:).run!
  end

  it 'creates the requested number of employees using batched insert' do
    run_seed!(240)

    expect(Employee.count).to eq(240)
  end

  it 'stores employees that pass validations when reloaded' do
    run_seed!(120)

    Employee.find_each do |employee|
      expect(employee).to be_valid
    end
  end

  it 'only uses first and last names supplied in the seed lists' do
    run_seed!(50)

    Employee.find_each do |employee|
      expect(first_names).to include(employee.first_name)
      expect(last_names).to include(employee.last_name)
    end
  end

  it 'is idempotent: a second run restores the same row count' do
    run_seed!(90)
    expect(Employee.count).to eq(90)

    run_seed!(90)
    expect(Employee.count).to eq(90)
  end

  it 'assigns managers to roughly one in eight employees' do
    run_seed!(800)

    with_manager = Employee.where.not(manager_id: nil).count
    expect(with_manager).to eq((7...800).step(8).count)
  end
end
