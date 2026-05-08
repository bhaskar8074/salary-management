# frozen_string_literal: true

require 'benchmark'

namespace :benchmark do
  desc 'Print how long it takes to seed employees (default SEED_COUNT=10000)'
  task seed: :environment do
    count = ENV.fetch('SEED_COUNT', 10_000).to_i

    puts "Benchmarking SeedRunner for #{count} employees…"
    result = Benchmark.measure { SeedRunner.run!(count:) }
    wall = format('%.3f', result.real)
    ut = format('%.3f', result.utime)
    st = format('%.3f', result.stime)
    puts "  #{wall}s wall time (utime #{ut}s, stime #{st}s)"
    puts "  Employee.count = #{Employee.count}"
  end
end
