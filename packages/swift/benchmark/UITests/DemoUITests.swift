import XCTest

final class DemoUITests: XCTestCase {
    func testAccessibility() {
        let app = XCUIApplication()
        app.launch()
        let icon = app.images["labeled-icon"]
        XCTAssertTrue(icon.waitForExistence(timeout: 10))
        XCTAssertEqual(icon.label, "Favorite icon")
        XCTAssertFalse(app.images["decorative-icon"].exists)
        let decorative = app.descendants(matching: .any)["decorative-icon"]
        // XCTest can expose a container for a view identifier even when the
        // underlying drawing is hidden from VoiceOver.
        if decorative.exists { XCTAssertTrue(decorative.label.isEmpty) }
        XCTAssertTrue(app.buttons["Favorites"].exists)
    }
}
