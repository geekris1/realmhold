"""Rebuild the offline game-map paths with Python 3 and Shapely 2."""
import json
import subprocess
from pathlib import Path
from shapely.geometry import shape


def build(code, filename, west, north, sx, sy):
    source = f'https://geo.datav.aliyun.com/areas_v3/bound/{code}_full.json'
    features = json.loads(subprocess.check_output(['curl', '-fsSL', '--retry', '2', source]))['features']
    regions = []
    for feature in features:
        props = feature['properties']
        name = props['name']
        geom = shape(feature['geometry']).simplify(0.032 if code == 100000 else 0.007)
        polygons = geom.geoms if geom.geom_type == 'MultiPolygon' else [geom]

        def project(x, y, inset=False):
            if inset:
                return round(844 + (x - 108) * 8), round(470 + (25 - y) * 9)
            return round((x - west) * sx), round((north - y) * sy)

        paths = []
        for polygon in polygons:
            inset = not name or polygon.bounds[3] < 18
            for ring in [polygon.exterior, *polygon.interiors]:
                points = [project(x, y, inset) for x, y in ring.coords]
                if len(set(points)) < 3:
                    x, y = points[0]
                    paths.append(f'M{x} {y}h1v1h-1Z')
                else:
                    paths.append('M' + ' '.join(f'{x},{y}' for (x, y) in points[:-1]) + 'Z')
        center = props.get('centroid') or props.get('center') or [west, north]
        regions.append(dict(name=name, point=project(*center), path=''.join(paths)))
    target = Path(__file__).resolve().parents[1] / 'src' / 'data' / f'{filename}.json'
    target.write_text(json.dumps(dict(source=source, regions=regions), ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    build(100000, 'chinaMap', 73, 54, 16, 19)
    build(420000, 'hubeiMap', 108.25, 33.4, 125, 145)
