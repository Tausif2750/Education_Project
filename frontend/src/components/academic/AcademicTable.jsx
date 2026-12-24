import Table from '../ui/Table'

function AcademicTable({ columns, rows, renderRow, caption }) {
  return (
    <Table caption={caption}>
      <thead>
        <tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr>
      </thead>
      <tbody>{rows.map(renderRow)}</tbody>
    </Table>
  )
}

export default AcademicTable
