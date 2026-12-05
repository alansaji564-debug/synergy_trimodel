const API_URL = import.meta.env.VITE_API_URL;
const response = await fetch(`${API_URL}/predict`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    drug1: drug1,
    drug2: drug2,
    cell_line: cellLine
  })
});
