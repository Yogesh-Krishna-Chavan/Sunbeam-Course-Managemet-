from app.lib.response import success


class ImportController:
    def __init__(self, service):
        self.service = service

    def upload(self, user, filename, rows):
        return success(self.service.create(user, filename, rows))

    def preview(self, id):
        return success(self.service.preview(id))

    def validate(self, id):
        return success(self.service.revalidate(id))

    def commit(self, id):
        return success(self.service.commit(id))
