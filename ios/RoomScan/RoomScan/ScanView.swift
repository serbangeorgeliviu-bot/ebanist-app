import SwiftUI
import UIKit
import RoomPlan

/// Ține legătura dintre butonul „Gata” din SwiftUI și sesiunea de scanare.
final class ScanController: ObservableObject {
    fileprivate weak var host: ScanViewController?
    func finish() { host?.finish() }
}

/// Ecranul de scanare: `RoomCaptureView` (Apple RoomPlan) într-un UIViewController.
struct ScanView: UIViewControllerRepresentable {
    let controller: ScanController
    let onResult: (CapturedRoom) -> Void
    let onError: (String) -> Void

    func makeUIViewController(context: Context) -> ScanViewController {
        let vc = ScanViewController()
        vc.onResult = onResult
        vc.onError = onError
        controller.host = vc
        return vc
    }

    func updateUIViewController(_ vc: ScanViewController, context: Context) {}
}

final class ScanViewController: UIViewController, RoomCaptureViewDelegate {
    var onResult: ((CapturedRoom) -> Void)?
    var onError: ((String) -> Void)?

    private var captureView: RoomCaptureView!
    private let config = RoomCaptureSession.Configuration()
    private var stopped = false

    override func viewDidLoad() {
        super.viewDidLoad()
        captureView = RoomCaptureView(frame: view.bounds)
        captureView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        captureView.delegate = self
        view.addSubview(captureView)
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        captureView.captureSession.run(configuration: config)
    }

    override func viewWillDisappear(_ animated: Bool) {
        super.viewWillDisappear(animated)
        if !stopped { captureView.captureSession.stop() }
    }

    /// Oprește scanarea; RoomPlan procesează și cheamă `captureView(didPresent:)`.
    func finish() {
        guard !stopped else { return }
        stopped = true
        captureView.captureSession.stop()
    }

    // MARK: RoomCaptureViewDelegate

    func captureView(shouldPresent roomDataForProcessing: CapturedRoomData, error: Error?) -> Bool {
        true
    }

    func captureView(didPresent processedResult: CapturedRoom, error: Error?) {
        if let error = error {
            onError?(error.localizedDescription)
            return
        }
        onResult?(processedResult)
    }
}
