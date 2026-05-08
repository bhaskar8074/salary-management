# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'Api::V1::Insights', type: :request do
  def json_response
    response.parsed_body
  end

  describe 'GET /api/v1/insights/by_country' do
    it 'returns aggregated salary stats per country' do
      create(:employee, country: 'US', salary_cents: 50_000)

      get '/api/v1/insights/by_country'

      expect(response).to have_http_status(:ok)
      rows = json_response['data']
      expect(rows).to be_an(Array)
      expect(rows.first).to include('country' => 'US')
    end
  end

  describe 'GET /api/v1/insights/by_job_title' do
    it 'returns cohort averages when present' do
      create(:employee, country: 'US', job_title: 'Developer', salary_cents: 90_000)

      get '/api/v1/insights/by_job_title', params: { country: 'US', job_title: 'Developer' }

      expect(response).to have_http_status(:ok)
      expect(json_response['data']).to include(
        'country' => 'US',
        'job_title' => 'Developer',
        'avg' => 90_000,
        'count' => 1
      )
    end

    it 'returns 404 when cohort is missing' do
      get '/api/v1/insights/by_job_title', params: { country: 'US', job_title: 'Ghost' }

      expect(response).to have_http_status(:not_found)
    end
  end

  describe 'GET /api/v1/insights/percentiles' do
    it 'returns percentile rows' do
      create(:employee, country: 'US', salary_cents: 10_000)

      get '/api/v1/insights/percentiles'

      expect(response).to have_http_status(:ok)
      expect(json_response['data']).to be_an(Array)
    end
  end

  describe 'GET /api/v1/insights/headcount' do
    it 'returns department headcount data' do
      create(:employee, department: 'HR')

      get '/api/v1/insights/headcount'

      expect(response).to have_http_status(:ok)
      expect(json_response['data']).to be_an(Array)
    end
  end
end
