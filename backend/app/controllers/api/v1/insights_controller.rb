# frozen_string_literal: true

module Api
  module V1
    class InsightsController < ApplicationController
      def by_country
        render json: { data: SalaryInsights.by_country }
      end

      def by_job_title
        result = SalaryInsights.by_job_title_in_country(
          country: params.require(:country),
          job_title: params.require(:job_title)
        )

        if result.nil?
          render json: { error: 'Cohort not found' }, status: :not_found
        else
          render json: { data: result }
        end
      end

      def percentiles
        render json: { data: SalaryInsights.percentiles_by_country }
      end

      def headcount
        render json: { data: SalaryInsights.headcount_by_department }
      end
    end
  end
end
