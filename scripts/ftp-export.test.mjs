import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { routeFolder, redirectDocument } from "./ftp-export.mjs";

describe("traditional FTP routing", () => {
  test("product pages use a root hash link so new pages require no server rewrites", () => {
    const html = redirectDocument("/products/new-product/");
    assert.ok(html.includes('location.replace("/#/products/new-product"+location.search)'));
  });
  test("Indonesian URLs keep their language", () => {
    assert.equal(routeFolder("/id/products/asphalt/"), "id/products/asphalt");
    assert.ok(redirectDocument("/id/about").includes('/#/id/about'));
  });
  test("page export cannot escape the FTP directory", () => {
    assert.throws(() => routeFolder("/../private"), /Unsafe route path/);
    assert.throws(() => routeFolder("/products/../../secret"), /Unsafe route path/);
  });
});
