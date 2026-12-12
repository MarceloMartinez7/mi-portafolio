export default function ExpensesFilters({
  filters,
  categoryOptions,
  accountOptions,
  onChange,
  onClear,
}) {
  function handleChange(event) {
    const { name, value } = event.target;

    if (name === "type") {
      onChange({
        ...filters,
        type: value,
        category: "",
      });

      return;
    }

    onChange({
      ...filters,
      [name]: value,
    });
  }

  return (
    <section className="expenses-filterbar">
      <div className="row g-3 align-items-end">
        <div className="col-12 col-md-3">
          <label className="form-label">Mes</label>
          <input
            className="form-control"
            type="month"
            name="month"
            value={filters.month}
            onChange={handleChange}
          />
        </div>

        <div className="col-12 col-md-2">
          <label className="form-label">Tipo</label>
          <select
            className="form-select"
            name="type"
            value={filters.type}
            onChange={handleChange}
          >
            <option value="">Todos</option>
            <option value="income">Ingresos</option>
            <option value="expense">Gastos</option>
          </select>
        </div>

        <div className="col-12 col-md-3">
          <label className="form-label">Categoría</label>
          <select
            className="form-select"
            name="category"
            value={filters.category}
            onChange={handleChange}
          >
            <option value="">Todas</option>

            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12 col-md-2">
          <label className="form-label">Cuenta</label>
          <select
            className="form-select"
            name="account_id"
            value={filters.account_id}
            onChange={handleChange}
          >
            <option value="">Todas</option>

            {accountOptions.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12 col-md-2">
          <button
            type="button"
            className="btn btn-outline-secondary w-100"
            onClick={onClear}
          >
            Limpiar
          </button>
        </div>
      </div>
    </section>
  );
}