// Turns the original project files into web-ready files for the project pages.
//
//   Run from the repo folder:   swift tools/build-media.swift
//   Only one project:           swift tools/build-media.swift hideaway-residence
//   Convert videos again too:   swift tools/build-media.swift hideaway-residence --video
//
// It reads   images/Portfolio Images_Renderings/<Project Name>/
//                Plans/        PDFs (every page becomes one image) or images
//                Renderings/   images, or PDFs (every page becomes one image)
//                Construction/, Project Completion/   photos, the same way
//                any .mp4 / .mov anywhere in the project folder -> VIDEO
//            Plans/<Group>/, Renderings/<Group>/  the same, split into groups
//                (two buildings in one project); name each group in js/projects.js
// and writes images/projects/<project-slug>/[<group>/]plans|renderings|video/ plus
// js/media.js, the list of files the project pages show.
//
// The original folder is not uploaded to GitHub (see .gitignore): it is too big
// and has files over GitHub's 100 MB limit. Only the converted files are.

import AppKit
import AVFoundation
import CoreImage
import Foundation
import ImageIO
import PDFKit
import UniformTypeIdentifiers

let sourceRoot = "images/Portfolio Images_Renderings"
let outputRoot = "images/projects"
let manifestPath = "js/media.js"

let maxEdge = 2400            // longest side of every image, in pixels
let jpegQuality = 0.78
let maxVideoBytes = 95_000_000  // GitHub refuses files over 100 MB

// Files that are not Israel's work (product photos downloaded for reference).
let skipNames: Set<String> = [
  "Thumbs.db", ".DS_Store",
  "Modern-Exterior-Window-picture-frame-trim.webp",
  "rustwall-a606-10.jpg",
]

// Per-file changes, by original file name.
//   skip:      leave the file out
//   keepLeft:  keep only this fraction of the width, from the left
//              (cuts off a sheet's title block on the right edge)
//   trimTop:   cut off this fraction of the height, from the top (extra sky)
//   crop:      keep only [x, y, width, height] of each page or image, as fractions
//              measured from its top-left corner (done first; covers then
//              measure from the cropped image)
//   cover:     white boxes painted over private text (a lot number, say),
//              each [x, y, width, height] as fractions of the finished
//              image, measured from its top-left corner; a 5th number
//              limits the box to that page of a PDF (1 = first page)
//   order:     files are used in name order; a lower number moves one
//              ahead of the rest of its section (default 0)
//   pages:     only these pages of a PDF (1 = first page); default all
//   start/end: trim a video, in seconds
//   mute:      drop a video's sound
//   blur:      boxes blurred beyond recognition (faces), measured like cover
struct Adjust {
  var skip = false; var keepLeft = 1.0; var trimTop = 0.0; var crop: [Double]? = nil; var cover: [[Double]] = []; var order = 0
  var pages: [Int]? = nil
  var start: Double? = nil; var end: Double? = nil; var mute = false
  var blur: [[Double]] = []
}
let adjustments: [String: Adjust] = [
  // Hideaway: last sheet left out; aerial view shows the neighborhood.
  "23141 - A6.2 ELEVATIONS.pdf": Adjust(skip: true),
  "Rear View.png": Adjust(skip: true),
  "23141 - Hideaway Residence - DD Animation.mp4": Adjust(start: 5, end: 80),
  // Miralina: page 1 site data (address, parcel number, as already blanked on
  // the Residences sheet) and a clipped red markup at the right edge.
  "Katsuya_Plans.pdf": Adjust(cover: [[0.8625, 0.0389, 0.1300, 0.1625, 1],
                                      [0.9790, 0.6970, 0.0210, 0.0220],
                                      // pieces of the cropped title block at the right edge
                                      [0.9704, 0.9285, 0.0242, 0.0366, 2],
                                      [0.9704, 0.9285, 0.0242, 0.0366, 3],
                                      [0.9921, 0.016, 0.0079, 0.1144],
                                      [0.9921, 0.1688, 0.0079, 0.02, 1],
                                      [0.9921, 0.1688, 0.0079, 0.02, 2],
                                      [0.9921, 0.1688, 0.0079, 0.02, 3],
                                      [0.9921, 0.1688, 0.0079, 0.02, 4],
                                      [0.9921, 0.1688, 0.0079, 0.02, 5],
                                      [0.9921, 0.1688, 0.0079, 0.02, 6],
                                      [0.9967, 0.1688, 0.0033, 0.0069, 7],
                                      [0.9967, 0.1688, 0.0033, 0.0069, 8]]),
  "Residences_Plans.pdf": Adjust(cover: [ // pieces of the cropped title block at the right edge
                                      [0.9858, 0.9133, 0.0142, 0.0661, 2],
                                      [0.9733, 0.9259, 0.0267, 0.0546, 3],
                                      [0.9733, 0.9259, 0.0267, 0.0546, 4],
                                      [0.9733, 0.9259, 0.0267, 0.0546, 5],
                                      [0.9733, 0.9259, 0.0267, 0.0546, 6],
                                      [0.9733, 0.9259, 0.0267, 0.0546, 7],
                                      [0.9733, 0.9259, 0.0267, 0.0546, 8],
                                      [0.9958, 0.0161, 0.0042, 0.1895],
                                      [0.9958, 0.6433, 0.0042, 0.3446, 1],
                                      [0.995, 0.6433, 0.005, 0.3446, 2],
                                      [0.995, 0.6433, 0.005, 0.3446, 3],
                                      [0.995, 0.6433, 0.005, 0.3446, 4],
                                      [0.995, 0.6433, 0.005, 0.3446, 5],
                                      [0.995, 0.6433, 0.005, 0.3446, 6],
                                      [0.995, 0.6433, 0.005, 0.3446, 7],
                                      [0.995, 0.6433, 0.005, 0.3446, 8],
                                      [0.995, 0.6433, 0.005, 0.3446, 9],
                                      [0.995, 0.6433, 0.005, 0.3446, 10],
                                      [0.995, 0.6433, 0.005, 0.3446, 11],
                                      [0.995, 0.6433, 0.005, 0.3446, 12],
                                      [0.995, 0.6433, 0.005, 0.3446, 13],
                                      [0.995, 0.6433, 0.005, 0.3446, 14]]),
  // Miralina: the main Residences renderings go before the pool ones.
  "Residences_Renderings.pdf": Adjust(order: -1),
  // Sunlit Crest: hide the lot number and the exact lot area.
  "24131 - A1.2 ENLARGED SITE PLAN-A1.2.pdf": Adjust(cover: [[0.4883, 0.3830, 0.0317, 0.0146]]),
  "24131 - A2.4 MAIN LEVEL NOTED FLOOR PLAN-A2.4.pdf": Adjust(cover: [[0.7850, 0.9155, 0.0942, 0.0184]]),
  "24131 - A2.5 LOWER LEVEL NOTED FLOOR PLAN-A2.5.pdf": Adjust(cover: [[0.7850, 0.9155, 0.0942, 0.0184]]),
  // Silverleaf: hide the lot number and title-block slivers on the sheets;
  // from the older full set keep only the sheets not exported on their own
  // (A1.3 roof over topo, A5.3, A5.4) and hide its title block (client name,
  // address, lot).
  "01_Site Plan.pdf": Adjust(cover: [[0.7453, 0.1936, 0.0325, 0.0121]]),
  "02_Main Level.pdf": Adjust(cover: [[0.9917, 0, 0.0083, 1]]),
  "05_Roof Plan and Elevationspdf.pdf": Adjust(cover: [[0.9917, 0, 0.0083, 1]]),
  "06_Full Plan Set.pdf": Adjust(cover: [[0.92, 0, 0.08, 1]], pages: [2, 9, 10]),
  // Wingspan: two very wide panoramas; trim the empty top half of the sky.
  "Overall 1.jpg": Adjust(trimTop: 0.5),
  "Overall 2.jpg": Adjust(trimTop: 0.5),
  // Arcadia 32: site plan cut down to the drawing (the rest of the sheet has the
  // address, parcel numbers, zoning cases and vicinity map); slivers of the city's
  // plan-review stamp trimmed off the sheet edges.
  "01-site plan.pdf": Adjust(crop: [0, 0.414, 0.645, 0.586],
                             cover: [[0.08, 0, 0.09, 0.03], [0.43, 0, 0.07, 0.03],   // neighbours' APNs
                                     [0.015, 0.243, 0.07, 0.034], [0.015, 0.476, 0.07, 0.034],
                                     [0.015, 0.708, 0.075, 0.05], [0.415, 0.86, 0.135, 0.034],
                                     [0.958, 0.355, 0.036, 0.196],                   // N. 32ND STREET
                                     [0.918, 0.41, 0.034, 0.08]]),                   // P-1255-1, civil plans
  "02-unit plans.pdf": Adjust(crop: [0.01, 0.012, 0.99, 0.988]),
  "07-wall sections.pdf": Adjust(crop: [0, 0.012, 1, 0.976]),
  "IMG_1886.MOV": Adjust(mute: true),   // Arcadia 32 walk-by: background sound
  // Apache: neighbours' APNs and owners, address, applicant, vicinity map and street names on the site plan.
  "Apache Apartment Plans.pdf": Adjust(cover: [
    [0.196, 0.268, 0.026, 0.074, 1], [0.193, 0.585, 0.029, 0.064, 1],   // APN / OWNER
    [0.508, 0.100, 0.068, 0.036, 1], [0.663, 0.048, 0.100, 0.026, 1],   // address, applicant
    [0.826, 0.826, 0.168, 0.168, 1],                                     // vicinity map
    [0.301, 0.126, 0.058, 0.0195, 1], [0.457, 0.484, 0.017, 0.076, 1],  // street labels
    [0.328, 0.876, 0.071, 0.019, 1],
    [0.529, 0.329, 0.035, 0.0085, 1], [0.5415, 0.371, 0.029, 0.0095, 1], // setback table
    [0.6855, 0.355, 0.044, 0.0085, 1], [0.695, 0.397, 0.030, 0.0095, 1]]),
  // Miralina construction photo 13: two people's faces.
  "IMG_6952.jpeg": Adjust(blur: [[0.448, 0.46, 0.05, 0.045], [0.576, 0.445, 0.05, 0.048]]),
  // 2420: address, parcel number, applicant, vicinity map and street name on the site plan.
  "2420 Plans.pdf": Adjust(cover: [[0.849, 0.086, 0.11, 0.036, 1], [0.849, 0.1415, 0.065, 0.0125, 1],
                                   [0.849, 0.348, 0.09, 0.03, 1], [0.849, 0.403, 0.09, 0.02, 1],
                                   [0.848, 0.543, 0.148, 0.165, 1], [0.833, 0.388, 0.019, 0.092, 1]]),
]
func adjust(_ path: String) -> Adjust { adjustments[(path as NSString).lastPathComponent] ?? Adjust() }

let imageExts: Set<String> = ["png", "jpg", "jpeg", "webp", "tif", "tiff", "heic"]
let videoExts: Set<String> = ["mp4", "mov", "m4v"]

let fm = FileManager.default

func slugify(_ s: String) -> String {
  let lowered = s.lowercased()
  var out = ""
  for ch in lowered {
    if ch.isLetter || ch.isNumber { out.append(ch) } else if !out.hasSuffix("-") { out.append("-") }
  }
  return out.trimmingCharacters(in: CharacterSet(charactersIn: "-"))
}

/// Every file under `dir`, sorted the way Finder sorts names (A2 before A10).
func files(under dir: String) -> [String] {
  guard let e = fm.enumerator(atPath: dir) else { return [] }
  var list: [String] = []
  for case let rel as String in e {
    var isDir: ObjCBool = false
    let full = (dir as NSString).appendingPathComponent(rel)
    if fm.fileExists(atPath: full, isDirectory: &isDir), !isDir.boolValue,
       !skipNames.contains((rel as NSString).lastPathComponent) {
      list.append(full)
    }
  }
  return list.sorted { $0.localizedStandardCompare($1) == .orderedAscending }
}

func ext(_ path: String) -> String { (path as NSString).pathExtension.lowercased() }

/// Draws `image` onto a white canvas no bigger than maxEdge and saves it as a JPEG.
func writeJPEG(_ original: CGImage, to path: String, adjust a: Adjust = Adjust(), page: Int = 1) {
  let keepLeft = a.keepLeft
  var image = original
  if let c = a.crop, c.count == 4, let cut = original.cropping(to: CGRect(
      x: Int(c[0] * Double(original.width)), y: Int(c[1] * Double(original.height)),
      width: Int(c[2] * Double(original.width)), height: Int(c[3] * Double(original.height)))) { image = cut }
  if keepLeft < 1.0, let cut = image.cropping(to: CGRect(x: 0, y: 0,
      width: Int(Double(image.width) * keepLeft), height: image.height)) { image = cut }
  if a.trimTop > 0 {
    let top = Int(Double(image.height) * a.trimTop)   // CGImage crops measure y from the top
    if let cut = image.cropping(to: CGRect(x: 0, y: top, width: image.width, height: image.height - top)) { image = cut }
  }
  let w = image.width, h = image.height
  let scale = min(1.0, Double(maxEdge) / Double(max(w, h)))
  let tw = max(1, Int((Double(w) * scale).rounded())), th = max(1, Int((Double(h) * scale).rounded()))
  guard let ctx = CGContext(data: nil, width: tw, height: th, bitsPerComponent: 8, bytesPerRow: 0,
                            space: CGColorSpace(name: CGColorSpace.sRGB)!,
                            bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue) else { return }
  ctx.setFillColor(CGColor(red: 1, green: 1, blue: 1, alpha: 1))
  ctx.fill(CGRect(x: 0, y: 0, width: tw, height: th))
  ctx.interpolationQuality = .high
  ctx.draw(image, in: CGRect(x: 0, y: 0, width: tw, height: th))
  for r in a.cover where r.count == 4 || (r.count == 5 && Int(r[4]) == page) {  // CG measures y from the bottom
    ctx.fill(CGRect(x: r[0] * Double(tw), y: (1 - r[1] - r[3]) * Double(th),
                    width: r[2] * Double(tw), height: r[3] * Double(th)))
  }
  if !a.blur.isEmpty, let drawn = ctx.makeImage() {
    let ci = CIImage(cgImage: drawn), cictx = CIContext()
    for r in a.blur where r.count == 4 || (r.count == 5 && Int(r[4]) == page) {
      let rect = CGRect(x: r[0] * Double(tw), y: (1 - r[1] - r[3]) * Double(th),
                        width: r[2] * Double(tw), height: r[3] * Double(th)).integral
      let soft = ci.clampedToExtent().applyingGaussianBlur(sigma: max(rect.width, rect.height) / 6).cropped(to: rect)
      if let patch = cictx.createCGImage(soft, from: rect) { ctx.draw(patch, in: rect) }
    }
  }
  guard let flat = ctx.makeImage(),
        let dest = CGImageDestinationCreateWithURL(URL(fileURLWithPath: path) as CFURL,
                                                   UTType.jpeg.identifier as CFString, 1, nil) else { return }
  CGImageDestinationAddImage(dest, flat, [kCGImageDestinationLossyCompressionQuality: jpegQuality] as CFDictionary)
  CGImageDestinationFinalize(dest)
}

/// Returns the images for one file: one for a picture, one per page for a PDF.
func convert(_ src: String, into dir: String, startingAt n: inout Int, web: String) -> [String] {
  var made: [String] = []
  func nextName() -> (String, String) {
    n += 1
    let name = String(format: "%03d.jpg", n)
    return ((dir as NSString).appendingPathComponent(name), web + "/" + name)
  }
  if ext(src) == "pdf" {
    guard let doc = PDFDocument(url: URL(fileURLWithPath: src)) else {
      print("  ! could not open \(src)"); return []
    }
    for i in 0..<doc.pageCount {
      autoreleasepool {
        if let keep = adjust(src).pages, !keep.contains(i + 1) { return }
        guard let page = doc.page(at: i) else { return }
        let box = page.bounds(for: .cropBox)
        let rotated = page.rotation % 180 != 0
        let pw = rotated ? box.height : box.width, ph = rotated ? box.width : box.height
        let scale = Double(maxEdge) / Double(max(pw, ph))
        let size = NSSize(width: pw * scale, height: ph * scale)
        let thumb = page.thumbnail(of: size, for: .cropBox)
        var rect = NSRect(origin: .zero, size: thumb.size)
        if let cg = thumb.cgImage(forProposedRect: &rect, context: nil, hints: nil) {
          let (file, url) = nextName()
          writeJPEG(cg, to: file, adjust: adjust(src), page: i + 1)
          made.append(url)
        }
      }
    }
    print("  \((src as NSString).lastPathComponent): \(doc.pageCount) page(s)")
  } else {
    let opts = [kCGImageSourceShouldCache: false] as CFDictionary
    guard let source = CGImageSourceCreateWithURL(URL(fileURLWithPath: src) as CFURL, opts) else { return [] }
    let thumbOpts = [
      kCGImageSourceCreateThumbnailFromImageAlways: true,
      kCGImageSourceCreateThumbnailWithTransform: true,
      kCGImageSourceThumbnailMaxPixelSize: maxEdge,
    ] as CFDictionary
    if let cg = CGImageSourceCreateThumbnailAtIndex(source, 0, thumbOpts) {
      let (file, url) = nextName()
      writeJPEG(cg, to: file, adjust: adjust(src))
      made.append(url)
    }
  }
  return made
}

/// Re-encodes a video as an H.264 .mp4 (1080p at most) with no metadata.
func exportWithoutMetadata(_ src: String, to out: String, start: Double?, end: Double?, mute: Bool = false) {
  let source = AVURLAsset(url: URL(fileURLWithPath: src))
  // Only the picture and the sound: phones add metadata tracks (face detection, say).
  let asset = AVMutableComposition()
  let whole = CMTimeRange(start: .zero, duration: source.duration)
  for track in source.tracks where track.mediaType == .video || (track.mediaType == .audio && !mute) {
    guard let t = asset.addMutableTrack(withMediaType: track.mediaType, preferredTrackID: kCMPersistentTrackID_Invalid) else { continue }
    try? t.insertTimeRange(whole, of: track, at: .zero)
    t.preferredTransform = track.preferredTransform
  }
  guard let session = AVAssetExportSession(asset: asset, presetName: AVAssetExportPreset1920x1080) else { return }
  session.outputURL = URL(fileURLWithPath: out)
  session.outputFileType = .mp4
  session.metadata = []
  session.metadataItemFilter = .forSharing()
  session.shouldOptimizeForNetworkUse = true
  if start != nil || end != nil {
    let s = CMTime(seconds: start ?? 0, preferredTimescale: 600)
    session.timeRange = CMTimeRange(start: s, end: end.map { CMTime(seconds: $0, preferredTimescale: 600) } ?? .positiveInfinity)
  }
  let done = DispatchSemaphore(value: 0)
  session.exportAsynchronously { done.signal() }
  done.wait()
  if session.status != .completed { print("  ! export failed: \(session.error?.localizedDescription ?? "?")") }
}

/// Copies a video, or shrinks it when it is over GitHub's size limit. Also saves a poster frame.
func convertVideo(_ src: String, into dir: String, index: Int, web: String) -> [String: String]? {
  let name = String(format: "%03d", index)
  let out = (dir as NSString).appendingPathComponent(name + ".mp4")
  let poster = (dir as NSString).appendingPathComponent(name + ".jpg")
  let size = (try? fm.attributesOfItem(atPath: src)[.size] as? Int) ?? 0
  let a = adjust(src)
  var trim: [String] = []
  if let start = a.start { trim += ["--start", String(start)] }
  if let end = a.end { trim += ["--duration", String(end - (a.start ?? 0))] }
  if fm.fileExists(atPath: out) && !redoVideos {
    print("  video: keeping existing \(name).mp4 (add --video to convert it again)")
  } else if ext(src) != "mp4" {
    // Phone videos (.mov): HEVC, which not every browser plays, and they carry the
    // phone model, time and sometimes the place. Re-encode to H.264 without metadata.
    print("  converting video to H.264...")
    try? fm.removeItem(atPath: out)
    exportWithoutMetadata(src, to: out, start: a.start, end: a.end, mute: a.mute)
  } else if size <= maxVideoBytes && trim.isEmpty {
    try? fm.removeItem(atPath: out)
    try? fm.copyItem(atPath: src, toPath: out)
  } else {
    for preset in ["Preset1920x1080", "Preset1280x720", "Preset960x540"] {
      print("  converting video with \(preset)...")
      let p = Process()
      p.executableURL = URL(fileURLWithPath: "/usr/bin/avconvert")
      p.arguments = ["-s", src, "-p", preset, "-o", out, "--replace"] + trim
      try? p.run(); p.waitUntilExit()
      let newSize = (try? fm.attributesOfItem(atPath: out)[.size] as? Int) ?? Int.max
      if p.terminationStatus == 0 && newSize <= maxVideoBytes { break }
    }
  }
  guard fm.fileExists(atPath: out) else { print("  ! video failed: \(src)"); return nil }
  let gen = AVAssetImageGenerator(asset: AVURLAsset(url: URL(fileURLWithPath: out)))
  gen.appliesPreferredTrackTransform = true
  var entry = ["src": web + "/" + name + ".mp4"]
  if let frame = try? gen.copyCGImage(at: CMTime(seconds: 1, preferredTimescale: 600), actualTime: nil) {
    writeJPEG(frame, to: poster)
    entry["poster"] = web + "/" + name + ".jpg"
  }
  let mb = Double((try? fm.attributesOfItem(atPath: out)[.size] as? Int) ?? 0) / 1_000_000
  print("  video: \((src as NSString).lastPathComponent) -> \(String(format: "%.0f", mb)) MB")
  return entry
}

// ---------- Read the existing list so other projects are kept when building one ----------

var manifest: [String: Any] = [:]
if let text = try? String(contentsOfFile: manifestPath, encoding: .utf8),
   let start = text.firstIndex(of: "{"), let end = text.lastIndex(of: "}"),
   let data = String(text[start...end]).data(using: .utf8),
   let parsed = try? JSONSerialization.jsonObject(with: data) as? [String: Any] {
  manifest = parsed
}

// Videos are slow to convert and every new copy adds tens of MB to the repo's
// history, so an existing video is kept unless --video is given.
let redoVideos = CommandLine.arguments.contains("--video")
let only = Set(CommandLine.arguments.dropFirst().filter { !$0.hasPrefix("--") })
// Original folders whose name is not the project's title.
let folderSlugs = ["2420": "twenty-four-twenty-apartments"]

let projects = ((try? fm.contentsOfDirectory(atPath: sourceRoot)) ?? [])
  .filter { !$0.hasPrefix(".") }
  .sorted()

for folder in projects {
  let slug = folderSlugs[folder] ?? slugify(folder)
  if !only.isEmpty && !only.contains(slug) { continue }
  let projectDir = (sourceRoot as NSString).appendingPathComponent(folder)
  var isDir: ObjCBool = false
  guard fm.fileExists(atPath: projectDir, isDirectory: &isDir), isDir.boolValue else { continue }
  print("\(folder) -> \(slug)")

  var entry: [String: Any] = [:]
  let all = files(under: projectDir).filter { !adjust($0).skip }

  // Start clean (videos are kept: see --video).
  let projectOut = "\(outputRoot)/\(slug)"
  for old in (try? fm.contentsOfDirectory(atPath: projectOut)) ?? [] where old != "video" {
    try? fm.removeItem(atPath: (projectOut as NSString).appendingPathComponent(old))
  }

  // Plans/<Group>/ and Renderings/<Group>/ subfolders split a project into
  // groups (Miralina: Katsuya and Residences), each with its own plans and
  // renderings. Files straight inside Plans/ or Renderings/ are not grouped.
  var groups: [String: [String: Any]] = [:]
  let sectionFolders = ["plans": "Plans", "renderings": "Renderings",
                        "construction": "Construction", "completion": "Project Completion"]
  for section in ["plans", "renderings", "construction", "completion"] {
    let sectionDir = (projectDir as NSString).appendingPathComponent(sectionFolders[section]!)
    var byGroup: [String: [String]] = [:]
    for f in all where f.hasPrefix(sectionDir + "/") && (ext(f) == "pdf" || imageExts.contains(ext(f))) {
      let parts = String(f.dropFirst(sectionDir.count + 1)).split(separator: "/")
      byGroup[parts.count > 1 ? slugify(String(parts[0])) : "", default: []].append(f)
    }
    for (group, sources) in byGroup.sorted(by: { $0.key < $1.key }) {
      let out = group.isEmpty ? "\(projectOut)/\(section)" : "\(projectOut)/\(group)/\(section)"
      try? fm.createDirectory(atPath: out, withIntermediateDirectories: true)
      var n = 0
      var list: [String] = []
      let ordered = sources.enumerated().sorted {
        (adjust($0.element).order, $0.offset) < (adjust($1.element).order, $1.offset)
      }.map { $0.element }
      for f in ordered { list += convert(f, into: out, startingAt: &n, web: out) }
      print("  \(group.isEmpty ? "" : group + " ")\(section): \(list.count) image(s)")
      if list.isEmpty { continue }
      if group.isEmpty { entry[section] = list } else { groups[group, default: ["key": group]][section] = list }
    }
  }
  if !groups.isEmpty { entry["groups"] = groups.keys.sorted().map { groups[$0]! } }

  let videoOut = "\(outputRoot)/\(slug)/video"
  var videos: [[String: String]] = []
  for f in all where videoExts.contains(ext(f)) {
    try? fm.createDirectory(atPath: videoOut, withIntermediateDirectories: true)
    if let v = convertVideo(f, into: videoOut, index: videos.count + 1, web: videoOut) { videos.append(v) }
  }
  if !videos.isEmpty { entry["video"] = videos }

  manifest[slug] = entry
}

// ---------- Write js/media.js ----------

let json = try JSONSerialization.data(withJSONObject: manifest, options: [.prettyPrinted, .sortedKeys, .withoutEscapingSlashes])
let header = """
// Made by tools/build-media.swift: do not edit by hand.
// The plans, renderings and videos shown on each project page.

"""
try (header + "window.PROJECT_MEDIA = " + String(data: json, encoding: .utf8)! + ";\n")
  .write(toFile: manifestPath, atomically: true, encoding: .utf8)
print("Wrote \(manifestPath)")
