import { fetchUIComponents } from "../src/utils/api.js";

(async function () {
  try {
    const components = await fetchUIComponents();
    console.log(JSON.stringify(components, null, 2));
  } catch (err) {
    console.error("Error fetching UI components:", err);
    process.exit(1);
  }
})();
