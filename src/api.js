import axios from 'axios';
import { config } from './config.js';

const BASE_URL = 'https://products.izettle.com';

function getClient() {
  const apiKey = config.getApiKey();
  if (!apiKey) {
    throw new Error('API key not configured. Run: izettle config set --api-key YOUR_KEY');
  }

  return axios.create({
    baseURL: BASE_URL,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  });
}

function orgPath(orgId, path) {
  return `/organizations/${orgId}${path}`;
}

// Products

export async function listProducts(orgId, params = {}) {
  const client = getClient();
  const response = await client.get(orgPath(orgId, '/products/v2'), { params });
  return response.data;
}

export async function getProduct(orgId, productUuid) {
  const client = getClient();
  const response = await client.get(orgPath(orgId, `/products/v2/${productUuid}`));
  return response.data;
}

export async function createProduct(orgId, productData) {
  const client = getClient();
  const response = await client.post(orgPath(orgId, '/products/v2'), productData);
  return response.data;
}

export async function updateProduct(orgId, productUuid, productData) {
  const client = getClient();
  const response = await client.put(orgPath(orgId, `/products/v2/${productUuid}`), productData);
  return response.data;
}

export async function deleteProduct(orgId, productUuid) {
  const client = getClient();
  const response = await client.delete(orgPath(orgId, `/products/v2/${productUuid}`));
  return response.data;
}

// Categories

export async function listCategories(orgId) {
  const client = getClient();
  const response = await client.get(orgPath(orgId, '/categories/v2'));
  return response.data;
}

export async function deleteCategory(orgId, categoryUuid) {
  const client = getClient();
  const response = await client.delete(orgPath(orgId, `/categories/v2/${categoryUuid}`));
  return response.data;
}

// Discounts

export async function listDiscounts(orgId) {
  const client = getClient();
  const response = await client.get(orgPath(orgId, '/discounts'));
  return response.data;
}

export async function deleteDiscount(orgId, discountUuid) {
  const client = getClient();
  const response = await client.delete(orgPath(orgId, `/discounts/${discountUuid}`));
  return response.data;
}

// Images

export async function listImages(orgId) {
  const client = getClient();
  const response = await client.get(orgPath(orgId, '/images'));
  return response.data;
}

// Import

export async function getImportStatus(orgId) {
  const client = getClient();
  const response = await client.get(orgPath(orgId, '/import/status'));
  return response.data;
}

// Library

export async function getLibrary(orgId) {
  const client = getClient();
  const response = await client.get(orgPath(orgId, '/libraries'));
  return response.data;
}
