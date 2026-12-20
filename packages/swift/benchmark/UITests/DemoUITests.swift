import XCTest

final class DemoUITests: XCTestCase {
    func testAccessibility() {
        let app = XCUIApplication()
        app.launch()
        let icon = app.descendants(matching: .any)["labeled-icon"]
        XCTAssertTrue(icon.waitForExistence(timeout: 10))
        XCTAssertEqual(icon.label, "Favorite icon")
        XCTAssertFalse(app.descendants(matching: .any)["decorative-icon"].exists)
        XCTAssertTrue(app.buttons["Favorites"].exists)
    }
}
