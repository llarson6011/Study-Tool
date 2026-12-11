import sys, json
import Vision, Quartz
from Foundation import NSURL
out = []
for path in sys.argv[1:]:
    url = NSURL.fileURLWithPath_(path)
    src = Quartz.CGImageSourceCreateWithURL(url, None)
    img = Quartz.CGImageSourceCreateImageAtIndex(src, 0, None)
    req = Vision.VNRecognizeTextRequest.alloc().init()
    req.setRecognitionLevel_(0)
    req.setUsesLanguageCorrection_(False)
    h = Vision.VNImageRequestHandler.alloc().initWithCGImage_options_(img, None)
    h.performRequests_error_([req], None)
    items = []
    for o in req.results() or []:
        c = o.topCandidates_(1)[0]
        b = o.boundingBox()
        items.append({'t': c.string(), 'x': b.origin.x, 'y': 1 - b.origin.y - b.size.height, 'w': b.size.width, 'h': b.size.height})
    out.append({'file': path, 'w': Quartz.CGImageGetWidth(img), 'h': Quartz.CGImageGetHeight(img), 'items': items})
print(json.dumps(out))
