# frozen_string_literal: true

class CreateEmployees < ActiveRecord::Migration[7.1]
  def change
    create_table :employees do |t|
      t.string :first_name, null: false
      t.string :last_name, null: false
      t.string :full_name, null: false
      t.string :email, null: false
      t.string :job_title, null: false
      t.string :department, null: false
      t.string :country, null: false
      t.integer :salary_cents, null: false
      t.string :currency, null: false, default: 'USD'
      t.date :hire_date, null: false
      t.string :employment_type, null: false
      t.references :manager, null: true, foreign_key: { to_table: :employees }

      t.timestamps
    end

    add_index :employees, :country
    add_index :employees, :email, unique: true
    add_index :employees, %i[country job_title]
    add_index :employees, :department
    add_index :employees, :full_name
  end
end
