# frozen_string_literal: true

module PercentileCalculator
  module_function

  # Linear interpolation on a pre-sorted array of numeric values (e.g. salary_cents).
  def percentile(sorted_values, percentile)
    values = sorted_values
    return nil if values.blank?

    n = values.length
    return values.first.round if n == 1

    k = (percentile / 100.0) * (n - 1)
    lower = k.floor
    upper = k.ceil
    return values[lower].round if lower == upper

    (values[lower] + ((values[upper] - values[lower]) * (k - lower))).round
  end
end
