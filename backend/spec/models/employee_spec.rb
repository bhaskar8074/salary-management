# frozen_string_literal: true

require 'rails_helper'

RSpec.describe Employee do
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
  end
end
