# frozen_string_literal: true

class NameGenerator
  def initialize(first_names_path:, last_names_path:)
    @first_names = read_lines(first_names_path)
    @last_names = read_lines(last_names_path)
  end

  def pair(index)
    fn = @first_names[index % @first_names.size]
    ln = @last_names[(index * 31) % @last_names.size]
    [fn, ln]
  end

  private

  def read_lines(path)
    File.readlines(path).map(&:strip).compact_blank.freeze
  end
end
