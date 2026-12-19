import Foundation
import RoomPlan
import simd

/// Formatul „ebanist-scan” v1 (milimetri). Același format îl citește `app/ebanist-scan.js` din Ebanist.
/// Aici nu se face nicio geometrie de contur: pereții pleacă ca segmente (centru, direcție, lungime,
/// înălțime), iar Ebanist îi leagă, află colțurile și unghiurile și pune golurile pe pereți.
struct EbanistScan: Encodable {
    struct Wall: Encodable {
        let cx: Double, cz: Double      // centrul segmentului în planul podelei (x, z din RoomPlan)
        let dx: Double, dz: Double      // direcția pe lățime, vector unitar
        let len: Double, h: Double      // lungime și înălțime, mm
        let base: Double                // marginea de jos față de podea, mm
    }
    struct Opening: Encodable {
        let kind: String                // "door" | "window" | "opening"
        let cx: Double, cz: Double
        let dx: Double, dz: Double
        let w: Double, h: Double, base: Double
    }
    struct Object: Encodable {
        let cat: String
        let cx: Double, cz: Double
        let w: Double, d: Double, h: Double, base: Double
    }

    let format = "ebanist-scan"
    let version = 1
    let source = "RoomPlan"
    let units = "mm"
    let createdAt: String
    let walls: [Wall]
    let openings: [Opening]
    let objects: [Object]
}

enum ScanExport {
    /// Rotunjire la 0,1 mm: cifre curate în fișier, fără să strice precizia scanului (1–2 cm).
    private static func mm(_ meters: Float) -> Double {
        (Double(meters) * 1000 * 10).rounded() / 10
    }

    private struct Frame {
        let cx: Double, cz: Double, dx: Double, dz: Double
        let w: Double, h: Double, base: Double
    }

    static func make(from room: CapturedRoom, now: Date = Date()) -> EbanistScan {
        // Podeaua = cea mai joasă muchie de jos a pereților.
        let floorY: Float = room.walls
            .map { $0.transform.columns.3.y - $0.dimensions.y / 2 }
            .min() ?? 0

        func frame(_ s: CapturedRoom.Surface) -> Frame {
            let t = s.transform
            // coloana 0 = axa locală x (pe lățime), coloana 3 = centrul, ambele în lume (y în sus)
            var dx = Double(t.columns.0.x), dz = Double(t.columns.0.z)
            let l = (dx * dx + dz * dz).squareRoot()
            if l > 1e-9 { dx /= l; dz /= l } else { dx = 1; dz = 0 }
            let h = s.dimensions.y
            return Frame(
                cx: mm(t.columns.3.x), cz: mm(t.columns.3.z), dx: dx, dz: dz,
                w: mm(s.dimensions.x), h: mm(h),
                base: max(0, mm(t.columns.3.y - h / 2 - floorY))
            )
        }

        let walls = room.walls.map { s -> EbanistScan.Wall in
            let f = frame(s)
            return .init(cx: f.cx, cz: f.cz, dx: f.dx, dz: f.dz, len: f.w, h: f.h, base: f.base)
        }

        func openings(_ list: [CapturedRoom.Surface], _ kind: String) -> [EbanistScan.Opening] {
            list.map { s in
                let f = frame(s)
                return .init(kind: kind, cx: f.cx, cz: f.cz, dx: f.dx, dz: f.dz, w: f.w, h: f.h, base: f.base)
            }
        }
        let ops = openings(room.doors, "door") + openings(room.windows, "window") + openings(room.openings, "opening")

        let objects = room.objects.map { o -> EbanistScan.Object in
            let t = o.transform, h = o.dimensions.y
            return .init(
                cat: String(describing: o.category),
                cx: mm(t.columns.3.x), cz: mm(t.columns.3.z),
                w: mm(o.dimensions.x), d: mm(o.dimensions.z), h: mm(h),
                base: max(0, mm(t.columns.3.y - h / 2 - floorY))
            )
        }

        let iso = ISO8601DateFormatter()
        return EbanistScan(createdAt: iso.string(from: now), walls: walls, openings: ops, objects: objects)
    }

    /// Scrie JSON-ul într-un fișier temporar și întoarce adresa lui (pentru „Distribuie” / „Salvează în Fișiere”).
    static func writeFile(_ scan: EbanistScan, now: Date = Date()) throws -> URL {
        let enc = JSONEncoder()
        enc.outputFormatting = [.prettyPrinted, .sortedKeys]
        let data = try enc.encode(scan)
        let f = DateFormatter()
        f.dateFormat = "yyyyMMdd-HHmm"
        f.locale = Locale(identifier: "en_US_POSIX")
        let url = FileManager.default.temporaryDirectory.appendingPathComponent("camera-\(f.string(from: now)).json")
        try data.write(to: url, options: .atomic)
        return url
    }
}
