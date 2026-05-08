# frozen_string_literal: true

class ManagerAssigner
  # Roughly one in eight employees get a manager (positions 8, 16, … in one-based terms).
  def self.assign!(ordered_ids)
    ids = ordered_ids
    return if ids.blank?

    n = ids.size
    target_indices = (7...n).step(8).to_a
    return if target_indices.empty?

    pairs = []
    target_indices.each do |idx|
      employee_id = ids[idx]
      manager_id = (ids - [employee_id]).sample
      pairs << [employee_id, manager_id]
    end

    pairs.each_slice(400) do |batch|
      cases = batch.map { |employee_id, manager_id| "WHEN #{employee_id.to_i} THEN #{manager_id.to_i}" }.join(' ')
      id_list = batch.map { |employee_id, _| employee_id.to_i }.join(',')
      sql = "UPDATE employees SET manager_id = CASE id #{cases} END WHERE id IN (#{id_list})"
      Employee.connection.execute(sql)
    end
  end
end
