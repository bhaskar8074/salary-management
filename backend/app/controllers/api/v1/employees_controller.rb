# frozen_string_literal: true

module Api
  module V1
    class EmployeesController < ApplicationController
      def index
        filtered = EmployeeFilter.new(scope: Employee.all, params: filter_params).call
        employees = filtered.page(page_param).per(per_page_param)

        render json: {
          data: employees.map { |employee| EmployeeSerializer.new(employee).to_h },
          meta: pagination_meta(employees)
        }
      end

      def facets
        job_titles = Employee.distinct_job_titles(country: facets_country_param)
        render json: { data: { job_titles: } }
      end

      def show
        employee = Employee.find(params[:id])
        render json: { data: EmployeeSerializer.new(employee).to_h }
      end

      def create
        employee = Employee.new(employee_params)
        if employee.save
          render json: { data: EmployeeSerializer.new(employee).to_h }, status: :created
        else
          render json: { errors: employee.errors.full_messages }, status: :unprocessable_content
        end
      end

      def update
        employee = Employee.find(params[:id])
        if employee.update(employee_params)
          render json: { data: EmployeeSerializer.new(employee).to_h }
        else
          render json: { errors: employee.errors.full_messages }, status: :unprocessable_content
        end
      end

      def destroy
        employee = Employee.find(params[:id])
        employee.destroy!
        head :no_content
      end

      private

      def facets_country_param
        c = params[:country].to_s.strip.upcase
        c.presence
      end

      def filter_params
        params.permit(:country, :job_title, :department, :search).to_h.symbolize_keys
      end

      def employee_params
        params.require(:employee).permit(
          :first_name,
          :last_name,
          :email,
          :job_title,
          :department,
          :country,
          :salary_cents,
          :currency,
          :hire_date,
          :employment_type,
          :manager_id
        )
      end

      def page_param
        page = params[:page].to_i
        page.positive? ? page : 1
      end

      def per_page_param
        per = params[:per_page].to_i
        return 25 if per <= 0

        [per, 100].min
      end

      def pagination_meta(collection)
        {
          page: collection.current_page,
          per_page: collection.limit_value,
          total: collection.total_count,
          total_pages: collection.total_pages
        }
      end
    end
  end
end
