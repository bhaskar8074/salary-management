# frozen_string_literal: true

require 'rails_helper'

RSpec.describe PercentileCalculator do
  describe '.percentile' do
    it 'matches linear interpolation for a four-point distribution' do
      sorted = [10_000, 20_000, 30_000, 40_000]

      expect(described_class.percentile(sorted, 25)).to eq(17_500)
      expect(described_class.percentile(sorted, 50)).to eq(25_000)
      expect(described_class.percentile(sorted, 75)).to eq(32_500)
      expect(described_class.percentile(sorted, 90)).to eq(37_000)
    end
  end
end
