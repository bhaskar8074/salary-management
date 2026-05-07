# frozen_string_literal: true

class Employee < ApplicationRecord
  validates :first_name, presence: true
  validates :last_name, presence: true
end
