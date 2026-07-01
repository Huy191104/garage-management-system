import { useEffect, useState } from "react";

function emptyFromFields(fields) {
  return fields.reduce((result, field) => {
    result[field.name] = field.defaultValue ?? "";
    return result;
  }, {});
}

function valueForInput(value) {
  return value ?? "";
}

function CrudPage({
  title,
  fields,
  columns,
  service,
  validate,
  toPayload,
  fromItem,
  extraActions,
  afterLoad,
  canUpdate = true,
}) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(() => emptyFromFields(fields));
  const [editingId, setEditingId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadItems = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await service.getAll();
      const data = response.data.data || [];
      setItems(data);
      if (afterLoad) {
        afterLoad(data);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Cannot load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    async function loadInitialItems() {
      try {
        const response = await service.getAll();
        const data = response.data.data || [];

        if (active) {
          setItems(data);
          if (afterLoad) {
            afterLoad(data);
          }
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Cannot load data");
        }
      }
    }

    loadInitialItems();

    return () => {
      active = false;
    };
  }, [afterLoad, service]);

  const resetForm = () => {
    setForm(emptyFromFields(fields));
    setEditingId(null);
    setDetail(null);
    setError("");
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const validationMessage = validate ? validate(form) : "";
    if (validationMessage) {
      setError(validationMessage);
      return;
    }

    const payload = toPayload ? toPayload(form) : form;

    try {
      if (editingId) {
        await service.update(editingId, payload);
      } else {
        await service.create(payload);
      }

      resetForm();
      await loadItems();
    } catch (err) {
      setError(err.response?.data?.message || "Cannot save data");
    }
  };

  const handleEdit = (item) => {
    const nextForm = fromItem ? fromItem(item) : item;
    setForm({
      ...emptyFromFields(fields),
      ...nextForm,
    });
    setEditingId(item.id);
    setDetail(null);
    setError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this record?")) {
      return;
    }

    try {
      await service.remove(id);
      await loadItems();
    } catch (err) {
      setError(err.response?.data?.message || "Cannot delete data");
    }
  };

  const renderField = (field) => {
    if (field.type === "select") {
      return (
        <select
          name={field.name}
          value={valueForInput(form[field.name])}
          onChange={handleChange}
          required={field.required}
        >
          <option value="">{field.placeholder || "Select"}</option>
          {(field.options || []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    }

    if (field.type === "textarea") {
      return (
        <textarea
          name={field.name}
          value={valueForInput(form[field.name])}
          onChange={handleChange}
          placeholder={field.placeholder}
          required={field.required}
        />
      );
    }

    return (
      <input
        name={field.name}
        type={field.type || "text"}
        value={valueForInput(form[field.name])}
        onChange={handleChange}
        placeholder={field.placeholder}
        required={field.required}
      />
    );
  };

  return (
    <div>
      <h1 className="page-title">{title}</h1>

      <section className="panel">
        <h2>{editingId ? "Edit" : "Add"} {title}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            {fields.map((field) => (
              <div className="field" key={field.name}>
                <label>{field.label}</label>
                {renderField(field)}
              </div>
            ))}
            <div className="button-row">
              <button className="btn primary" type="submit">
                {editingId ? "Update" : "Add"}
              </button>
              {editingId && (
                <button className="btn" type="button" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </div>
          {error && <div className="error">{error}</div>}
        </form>
      </section>

      {detail && (
        <section className="panel">
          <h2>Detail</h2>
          <pre>{JSON.stringify(detail, null, 2)}</pre>
        </section>
      )}

      <section className="panel">
        <h2>List</h2>
        {loading ? (
          <p className="muted">Loading...</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column.key}>{column.label}</th>
                  ))}
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    {columns.map((column) => (
                      <td key={column.key}>
                        {column.render ? column.render(item) : item[column.key]}
                      </td>
                    ))}
                    <td>
                      <div className="button-row">
                        <button className="btn small" type="button" onClick={() => setDetail(item)}>
                          Detail
                        </button>
                        {canUpdate && (
                          <button className="btn small" type="button" onClick={() => handleEdit(item)}>
                            Edit
                          </button>
                        )}
                        {extraActions && extraActions(item, loadItems)}
                        <button className="btn danger small" type="button" onClick={() => handleDelete(item.id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr>
                    <td colSpan={columns.length + 1} className="muted">
                      No data
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default CrudPage;
