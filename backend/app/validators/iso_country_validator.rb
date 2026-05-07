# frozen_string_literal: true

class IsoCountryValidator < ActiveModel::EachValidator
  def validate_each(record, attribute, value)
    return if value.blank?

    code = value.to_s.strip.upcase
    record[attribute] = code

    return if code.match?(/\A[A-Z]{2}\z/) && ISO3166::Country.codes.include?(code)

    record.errors.add(attribute, 'must be a valid ISO alpha-2 country code')
  end
end
