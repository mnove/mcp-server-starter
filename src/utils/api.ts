import { mcpConfig } from "../lib/config.js";
import {
  ComponentDetailSchema,
  ComponentSchema,
  ExampleComponentSchema,
  ExampleDetailSchema,
} from "./schemas.js";

/**
 *  Fetches all UI components from the registry.
 *  @returns An array of components with their details.
 */
export async function fetchUIComponents() {
  try {
    const response = await fetch(mcpConfig.registryFileUrl);
    if (!response.ok) {
      throw new Error(
        `Failed to fetch registry.json: ${response.statusText} - Status: ${response.status}`
      );
    }
    const data = await response.json();

    // support registry.json files that use either `registry` or `items`
    const entries: any[] = Array.isArray(data?.registry)
      ? data.registry
      : Array.isArray(data?.items)
      ? data.items
      : [];

    if (!entries.length) {
      console.warn("Registry file did not contain a 'registry' or 'items' array:", data);
      return [];
    }

    return entries
      .filter((item: any) => {
        // tolerate different type naming conventions but exclude example entries
        const t = item?.type;
        if (!t || typeof t !== "string") return false;
        return t.includes("component") && !t.includes("example");
      })
      .map((item: any) => {
        try {
          return ComponentSchema.parse({
            name: item.name,
            type: item.type,
            description: item.description,
          });
        } catch (parseError) {
          return null;
        }
      })
      .filter((v) => v !== null);
  } catch (error) {
    return [];
  }
}

/**
 * Fetches details for a specific component from the registry.
 * @param componentName The name of the component.
 * @returns The details of the component.
 */
export async function fetchComponentDetails(componentName: string) {
  try {
    const response = await fetch(
      `${mcpConfig.registryUrl}/${componentName}.json`
    );
    if (!response.ok) {
      throw new Error(
        `Failed to fetch component ${componentName}: ${response.statusText}`
      );
    }
    const data = await response.json();
    return ComponentDetailSchema.parse(data);
  } catch (error) {
    console.error(`Error fetching component ${componentName}:`, error);
    throw error;
  }
}

/**
 * Fetches example components from the registry.
 * @returns An array of example components.
 */
export async function fetchExampleComponents() {
  try {
    const response = await fetch(mcpConfig.registryFileUrl);

    if (!response.ok) {
      throw new Error(
        `Failed to fetch registry.json: ${response.statusText} - Status: ${response.status}`
      );
    }

    const data = await response.json();

    // console.log("Fetched registry data:", data);

    const entries: any[] = Array.isArray(data?.registry)
      ? data.registry
      : Array.isArray(data?.items)
      ? data.items
      : [];

    if (!entries.length) {
      console.error("Registry file did not contain a 'registry' or 'items' array:", data);
      return [];
    }

    return entries
      .filter((item: any) => {
        const t = item?.type;
        if (!t || typeof t !== "string") return false;
        // accept types that identify as examples (be tolerant of naming)
        return t.includes("example");
      })
      .map((item: any) => {
        try {
          return ExampleComponentSchema.parse({
            name: item.name,
            type: item.type,
            description: item.description,
            registryDependencies: item.registryDependencies || item.dependencies || [],
          });
        } catch (parseError) {
          // Skip entries that fail validation
          console.warn("Skipping malformed example entry:", item, parseError);
          return null;
        }
  })
  .filter((v) => v !== null);
  } catch (error) {
    console.error("Error fetching example components:", error);
    return [];
  }
}

/**
 * Fetches details for a specific example component.
 * @param exampleName The name of the example component.
 * @returns The details of the example component.
 */
export async function fetchExampleDetails(exampleName: string) {
  try {
    const response = await fetch(`${mcpConfig.registryUrl}/${exampleName}`);
    if (!response.ok) {
      throw new Error(
        `Failed to fetch example details for ${exampleName}: ${response.statusText}`
      );
    }
    const data = await response.json();
    return ExampleDetailSchema.parse(data);
  } catch (error) {
    console.error(`Error fetching example details for ${exampleName}:`, error);
    throw error;
  }
}
