# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'Api::V1::Employees', type: :request do
  def json_response
    response.parsed_body
  end

  def valid_employee_payload
    {
      employee: {
        first_name: 'Jane',
        last_name: 'Doe',
        email: 'jane.unique@example.com',
        job_title: 'Engineer',
        department: 'Engineering',
        country: 'US',
        salary_cents: 150_000,
        currency: 'USD',
        hire_date: '2022-06-01',
        employment_type: 'full_time'
      }
    }
  end

  describe 'GET /api/v1/employees' do
    it 'returns a paginated JSON payload with meta' do
      create_list(:employee, 3)

      get '/api/v1/employees'

      expect(response).to have_http_status(:ok)
      body = json_response
      expect(body['data'].size).to eq(3)
      expect(body['meta']).to include(
        'page' => 1,
        'per_page' => 25,
        'total' => 3,
        'total_pages' => 1
      )
    end

    it 'honors per_page and passes filters to EmployeeFilter' do
      create(:employee, country: 'US')
      create(:employee, country: 'CA')

      get '/api/v1/employees', params: { country: 'US', per_page: 10 }

      expect(response).to have_http_status(:ok)
      body = json_response
      expect(body['data'].pluck('country').uniq).to eq(['US'])
      expect(body['meta']['total']).to eq(1)
    end
  end

  describe 'GET /api/v1/employees/facets' do
    it 'returns distinct job titles across all employees when country is omitted' do
      create(:employee, country: 'US', job_title: 'Alpha Role')
      create(:employee, country: 'CA', job_title: 'Beta Role')

      get '/api/v1/employees/facets'

      expect(response).to have_http_status(:ok)
      titles = json_response.dig('data', 'job_titles')
      expect(titles).to match_array(%w[Alpha Role Beta Role])
    end

    it 'returns distinct job titles only for the given country' do
      create(:employee, country: 'US', job_title: 'Engineer')
      create(:employee, country: 'US', job_title: 'Designer')
      create(:employee, country: 'CA', job_title: 'Only In Canada')

      get '/api/v1/employees/facets', params: { country: 'US' }

      expect(response).to have_http_status(:ok)
      titles = json_response.dig('data', 'job_titles')
      expect(titles).to match_array(%w[Designer Engineer])
    end
  end

  describe 'POST /api/v1/employees' do
    it 'creates an employee and returns 201' do
      expect do
        post '/api/v1/employees', params: valid_employee_payload, as: :json
      end.to change(Employee, :count).by(1)

      expect(response).to have_http_status(:created)
      body = json_response
      expect(body['data']['email']).to eq('jane.unique@example.com')
      expect(body['data']['salary_cents']).to eq(150_000)
    end

    it 'returns 422 with validation messages when invalid' do
      post '/api/v1/employees',
           params: { employee: valid_employee_payload[:employee].merge(email: '') },
           as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(json_response['errors']).to include(match(/email/i))
    end
  end

  describe 'GET /api/v1/employees/:id' do
    it 'returns the employee' do
      employee = create(:employee)

      get "/api/v1/employees/#{employee.id}"

      expect(response).to have_http_status(:ok)
      expect(json_response['data']['id']).to eq(employee.id)
    end

    it 'returns 404 when missing' do
      get '/api/v1/employees/999_999'

      expect(response).to have_http_status(:not_found)
    end
  end

  describe 'PATCH /api/v1/employees/:id' do
    it 'updates the employee' do
      employee = create(:employee, job_title: 'Intern')

      patch "/api/v1/employees/#{employee.id}",
            params: { employee: { job_title: 'Lead' } },
            as: :json

      expect(response).to have_http_status(:ok)
      expect(json_response['data']['job_title']).to eq('Lead')
    end

    it 'returns 422 when validation fails' do
      employee = create(:employee)

      patch "/api/v1/employees/#{employee.id}",
            params: { employee: { salary_cents: 0 } },
            as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(json_response['errors']).not_to be_empty
    end

    it 'returns 404 when missing' do
      patch '/api/v1/employees/999_999', params: { employee: { job_title: 'X' } }, as: :json

      expect(response).to have_http_status(:not_found)
    end
  end

  describe 'DELETE /api/v1/employees/:id' do
    it 'removes the employee and responds with 204' do
      employee = create(:employee)

      expect do
        delete "/api/v1/employees/#{employee.id}"
      end.to change(Employee, :count).by(-1)

      expect(response).to have_http_status(:no_content)
    end

    it 'returns 404 when missing' do
      delete '/api/v1/employees/999_999'

      expect(response).to have_http_status(:not_found)
    end
  end
end
